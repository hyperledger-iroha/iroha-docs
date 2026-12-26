---
translation_locale: es
translation_source: /blockchain/sora-nexus-services.md
translation_source_hash: 2cdf014266f7ca65fa9e3828a8789fea7bc55c12dbd8e5f0c16c347e55c63bd3
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Servicios de SORA Nexus {#sora-nexus-services}

SORA Nexus añade en torno a Iroha 3 planos de servicio para aplicaciones. Estos servicios no son libros mayores independientes. Están anclados en el estado mundial de Iroha, los manifiestos de Norito, los registros de gobernanza y las familias de rutas de Torii.

La disponibilidad depende de la compilación del nodo y del perfil de la red. Usa [`/openapi.json`](/es/reference/torii-endpoints.md#app-and-sora-route-families) para descubrir las rutas generadas de la API de aplicaciones en el nodo de destino. Las rutas públicas locales de CID y las rutas well-known de SoraFS se montan fuera de ese documento generado, así que comprueba esas rutas directamente cuando revises un despliegue.

## Mapa de componentes {#component-map}

| Componente | Función | Interfaces principales |
| --- | --- | --- |
| [Soracloud](#soracloud) | Despliegue de aplicaciones, servicios alojados y control del ciclo de vida de los servicios. | `/v1/soracloud/*`, `/api/*`, `iroha soracloud ...` |
| [Inrou](#inrou) | Entorno de ejecución HTTP alojado para las revisiones de servicios de Soracloud que necesitan un plano HTTP en vivo. | Configuración del entorno de ejecución de Soracloud, anuncios de capacidades de los hosts, estado de ejecución de las réplicas |
| [SoraNet](#soranet) | Lecturas en tres saltos de contenido público fijado en SoraFS y una VPN de pago con un nodo de retransmisión de salida. | `iroha app sorafs private-read`, `/v1/vpn/*` |
| [Disponibilidad de datos (DA)](#data-availability-da) | Compromisos e intenciones de fijación para las cargas útiles a las que hacen referencia los carriles de Nexus, los manifiestos de SoraFS y los flujos de pruebas. | `/v1/da/*`, `iroha app da`, `FindDaPinIntent*`, `[nexus.da]` |
| [SoraFS](#sorafs) | Almacenamiento direccionado por contenido para manifiestos, cargas útiles CAR, contenido fijado, descargas por puerta de enlace y pruebas de recuperabilidad. | `/v1/sorafs/*`, `/sorafs/*`, `sorafs_cli`, `FindSorafsProviderOwner` |
| [SoraDNS](#soradns) | Nombres deterministas y atestación de resolutores para servicios y contenido alojados en SORA. | `/v1/soradns/*`, `/soradns/*`, eventos del directorio de resolutores |
| [Alojamiento de contenido](#content-hosting) | Paquetes estáticos pequeños que se almacenan en el libro mayor y que sirve Torii. | `/v1/content/*`, `iroha app content` |
| [Kaigi](#kaigi) | Registros del libro mayor para llamadas: miembros, uso y pago. | `/v1/kaigi/*`, `iroha app kaigi` |
| [Taikai](#taikai) | Segmentos firmados de una emisión en directo, publicados a través de DA. | `iroha app taikai`, `/v1/da/ingest` |
| [Aitai](#aitai) | Liquidación de moneda fiduciaria y activos a nivel de aplicación, respaldada por registros nativos de depósito en garantía y no por un libro mayor independiente. | `OpenAssetEscrow`, `FindAssetEscrow*`, `EscrowEventFilter`, funciones integradas `escrow_*` de Kotodama |

```mermaid
flowchart LR
    app["Application or user"] --> dns["SoraDNS name resolution"]
    app --> aitai["Aitai escrow app"]
    dns --> route["Soracloud route"]
    dns --> content["SoraFS content gateway"]
    route --> ivm["Deterministic IVM service"]
    route --> inrou["Inrou hosted HTTP service"]
    aitai --> escrow["Native escrow records"]
    content --> da["DA pin intents and commitments"]
    da --> storage["SoraFS providers"]
    app --> net["SoraNet (Rust)"]
    net --> pinned["Pinned public SoraFS content"]
    ledger["Iroha world state and governance"] --> dns
    ledger --> route
    ledger --> content
    ledger --> da
    escrow --> ledger
```

## Flujos habituales {#common-flows}

### Aplicación dividida alojada {#hosted-split-application}

Una aplicación típica que combina varios planos usa todas las piezas a la vez:

<FlowScene name="hostedApp">

1. Un navegador abre el host público, por ejemplo `<app>.sora`, que está registrado mediante SoraDNS.
2. Los recursos estáticos del frontend proceden de SoraFS, donde se empaquetaron y se fijaron.
3. Soracloud enruta `/api/v1/search` a un servicio HTTP de Inrou.
4. Soracloud enruta `/api/auth` y `/api/v1/user` a controladores deterministas de IVM.

</FlowScene>

| Ruta | Plano que la atiende | Motivo |
| ----------------- | --------------------- | ------------------------------------------------- |
| `/` | Contenido estático de SoraFS | Raíz de contenido reproducible y almacenamiento en caché en la puerta de enlace |
| `/assets/*` | Contenido estático de SoraFS | Recursos direccionados por contenido y pruebas del manifiesto |
| `/api/auth*` | Soracloud IVM | Autenticación protegida contra repeticiones y estado de los desafíos de la billetera |
| `/api/v1/user*` | Soracloud IVM | Cambios de estado sensibles para la gobernanza |
| `/api/v1/search*` | Soracloud Inrou | Servicio HTTP en vivo con su propia caché o su propio índice |

### Publicación de contenido {#content-publication}

La publicación en SoraFS establece el almacenamiento y la finalidad antes de que un nombre apunte al contenido:

<FlowScene name="sorafsPublish">

1. El publicador empaqueta el contenido y su manifiesto.
2. El publicador registra una fijación de pago, y el libro mayor asigna los proveedores.
3. El publicador sube los fragmentos a los proveedores asignados.
4. Cada proveedor verifica la carga útil completa y registra que ha terminado.
5. El publicador vuelve a leer el contenido y comprueba todos los resúmenes criptográficos.

</FlowScene>

El procedimiento completo es este:

1. Empaqueta la carga útil en un CAR determinista, un plan de fragmentos y un manifiesto de Norito.
2. Registra la fijación de pago y verifica su asignación finalizada de proveedores con un punto de control de la red configurada en el que confíes por una vía independiente.
3. Sube fragmentos de origen autenticados a los proveedores asignados. Cada proveedor verifica la carga útil completa y envía su propia finalización nativa.
4. Verifica que la finalización de cada proveedor asignado sea definitiva, y después vuelve a leer cada recurso empaquetado y comprueba su resumen criptográfico y su longitud.
5. Registra cualquier evidencia de DA adicional que exija el perfil de destino y vincula el contenido verificado a un nombre de SoraDNS o a una ruta de frontend estático de Soracloud.

## Aitai {#aitai}

Aitai es el corredor de aplicaciones de SORA para liquidaciones de tipo mercado, en las que un comprador y un vendedor coordinan un pago fuera de la cadena mientras Iroha controla la custodia del activo en la cadena. Para los nuevos flujos de custodia de activos numéricos debería usar la familia de instrucciones de depósito en garantía nativo en lugar de una cuenta de depósito que pertenezca a un contrato.

El depósito en garantía nativo mantiene la custodia en el libro mayor. El vendedor abre una oferta con `OpenAssetEscrow`, el comprador la acepta y marca el pago fuera de la cadena con `AcceptAssetEscrow` y `MarkEscrowPaymentSent`, y el vendedor libera los fondos con `ReleaseAssetEscrow` o cancela antes de que se marque el pago. Si el comprador y el vendedor no están de acuerdo, cualquiera de los dos puede abrir una disputa, y quien tenga `CanResolveEscrowDispute` puede resolverla y repartir el importe bloqueado.

Para conocer el ciclo de vida completo, los bloqueos genéricos de activos, el depósito en garantía anónimo, las consultas, los eventos y los ejemplos en Rust, consulta [Depósito en garantía nativo de activos](/es/blockchain/escrow.md).

| Interfaz de Aitai | Úsala para |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow` | Ofertas transparentes de activos numéricos, incluidos los flujos de liquidación denominados en XOR. |
| `OpenAnonymousAssetEscrow`, `AcceptAnonymousAssetEscrow`, `MarkAnonymousEscrowPaymentSent`, `ReleaseAnonymousAssetEscrow`, `CancelAnonymousAssetEscrow` | Ofertas blindadas, que usan pruebas adjuntas para los movimientos de financiación y de cierre. |
| `OpenEscrowDispute`, `ResolveEscrowDispute`, `OpenAnonymousEscrowDispute`, `ResolveAnonymousEscrowDispute` | Apertura de disputas y resolución de tipo arbitral. |
| `FindAssetEscrowById`, `FindAssetEscrowsBySeller`, `FindAssetEscrowsByBuyer`, `FindAssetEscrowsByStatus` | Páginas de estado de la aplicación, tareas de conciliación y herramientas de soporte. |
| `EscrowEventFilter` | Suscripciones en vivo a depósitos en garantía transparentes por ID de depósito, vendedor, comprador, estado o tipo de evento. |
| Kotodama `escrow_open_offer`, `escrow_accept`, `escrow_mark_payment_sent`, `escrow_release`, `escrow_cancel`, `escrow_open_dispute`, `escrow_resolve_dispute` | Llamadas a contratos de Kotodama respaldadas por las llamadas al sistema de depósito en garantía V1. |

En el uso público de Taira o Minamoto, trata el sistema de pago fuera de la cadena y cualquier flujo de soporte o de arbitraje como política de la aplicación. Iroha registra el estado de la custodia, los eventos del ciclo de vida, los hashes de evidencia y el movimiento final del activo; no verifica por sí mismo la liquidación en moneda fiduciaria.

## Comprobar un nodo de destino {#check-a-target-node}

Antes de usar los ejemplos de esta página, confirma que la familia de rutas existe en el nodo de destino:

```bash
export TORII_URL=https://taira.sora.org

curl -fsS "$TORII_URL/openapi.json" \
  | jq '.paths | keys[] | select(test("^/v1/(soracloud|sorafs|soradns|content|kaigi|connect|vpn|da)/"))'

curl -fsS -H 'Accept: application/json' "$TORII_URL/status" | jq .
```

`/openapi.json` es el endpoint canónico de OpenAPI. La disponibilidad exacta de cada ruta depende de las características de la compilación y de la configuración de la red. El documento no enumera las rutas públicas locales de CID ni las rutas well-known de SoraFS; comprueba esos endpoints directamente, como se describe más abajo.

### Comprobaciones rápidas de solo lectura en Taira {#taira-read-only-smoke-checks}

El endpoint público de Taira es útil para comprobaciones de lectura, pero no lo uses para ejemplos que modifican el estado, a menos que operes una cuenta autorizada y quieras cambiar el estado de la red de pruebas pública.

```bash
export TORII_URL=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TORII_URL/status" \
  | jq '{version: .build.version, peers, blocks, lanes: (.teu_lane_commit | length)}'

curl -fsS "$TORII_URL/v1/vpn/profile" \
  | jq '{available, relay_endpoint, supported_exit_classes}'

curl -fsS "$TORII_URL/v1/sorafs/storage/peers?limit=4" \
  | jq '{gateway_base_url, pin_torii_urls}'

curl -fsS -H 'Accept: application/json' "$TORII_URL/v1/soracloud/status" \
  | jq '.control_plane | {service_count, services: [.services[] | {service_name, current_version}]}'
```

Taira puede exponer rutas del plano de control propias del despliegue que no figuran en el mapa de rutas de OpenAPI. Considera `/openapi.json` como la especificación generada de las rutas que contiene, y confirma directamente las rutas propias del despliegue y las rutas públicas locales de SoraFS antes de documentarlas como disponibles.

## Soracloud {#soracloud}

Soracloud es el plano de control de aplicaciones de SORA. Lleva el control de los paquetes de despliegue, las revisiones de servicios, el enrutamiento, el estado de implantación, las entradas de configuración autoritativas, los secretos cifrados de los servicios, los registros del catálogo de modelos y los recibos de ejecución.

Soracloud usa dos planos de ejecución:

| Plano de ejecución | Entorno de ejecución | Úsalo para |
| ---------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `DeterministicService` | `Ivm` | Autenticación, estado de bóvedas, lecturas certificadas, controladores de buzón ordenado, cambios sensibles para la gobernanza |
| `HttpService` | `Inrou` | API HTTP en vivo y servicios respaldados por una caché o un índice |

El plano de control es autoritativo. Los comandos de despliegue, actualización, reversión, configuración, secretos, modelos y estado envían sus operaciones mediante Torii y leen el estado mundial confirmado; no dependen de una copia independiente local de la CLI. El enrutamiento público se basa en el prefijo más largo, así que un mismo host registrado puede repartir el tráfico entre rutas HTTP alojadas y rutas de API deterministas.

Soracloud también guarda registros del libro mayor para agentes, modelos, trabajos de entrenamiento y arrendamientos de Hugging Face (`iroha soracloud agent`, `model` y `hf`). Estos comandos administran registros, artefactos y arrendamientos. Soracloud no ejecuta inferencia en un modelo subido ni en un modelo arrendado de Hugging Face.

### Generar la estructura de una aplicación dividida {#scaffold-a-split-app}

La plantilla de aplicación dividida crea un frontend estático, una API en vivo alojada y un servicio determinista de bóveda y API:

```bash
iroha soracloud app init \
  --template split-app \
  --app-name solswap_indexer \
  --app-version 0.1.0 \
  --public-host solswap-indexer.sora \
  --output-dir ./apps/solswap-indexer

iroha soracloud app plan \
  --manifest ./apps/solswap-indexer/app_manifest.json

iroha soracloud app doctor \
  --manifest ./apps/solswap-indexer/app_manifest.json
```

`plan` muestra la división de rutas, los manifiestos de los servicios subordinados, las rutas de los scripts del espacio de trabajo y el modo de publicación previsto para el frontend. `doctor` valida la especificación local de la versión antes de que intervenga Torii.

### Desplegar y examinar el estado de la aplicación {#deploy-and-inspect-app-state}

Reutiliza una misma época futura de retención de SoraFS en todos los reintentos de la publicación. Como la plantilla de aplicación dividida contiene un servicio de Inrou, cualifica su artefacto exacto en los almacenes de proveedor sin conexión seleccionados antes del cambio en línea:

```bash
export SORACLOUD_TORII_URL=https://<soracloud-enabled-torii>
export SORAFS_RETENTION_EPOCH=<future-unix-seconds>

iroha soracloud app preseed \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --sorafs-retention-epoch "$SORAFS_RETENTION_EPOCH" \
  --inrou-preseed-target <validator-account,peer-id,absolute-store-path> \
  --inrou-preseed-max-capacity-bytes <bytes> \
  --inrou-preseed-helper /absolute/path/to/sorafs-node \
  --inrou-preseed-helper-sha256 <lowercase-sha256> \
  --receipt-out /absolute/path/to/solswap-inrou-preseed.json

iroha soracloud app release \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --sorafs-retention-epoch "$SORAFS_RETENTION_EPOCH" \
  --inrou-preseed-receipt /absolute/path/to/solswap-inrou-preseed.json \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud app status \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --torii-url "$SORACLOUD_TORII_URL"
```

Repite `--inrou-preseed-target` para cada almacén de proveedor que exija la política de despliegue. `release` compila y sincroniza los manifiestos, ejecuta el diagnóstico de la aplicación, envía una única mutación canónica de la infraestructura de la aplicación, concilia el estado autoritativo y verifica los destinos activos declarados. Una aplicación con artefactos de Inrou necesita el recibo de precarga o un recibo de validador firmado por cada host previsto, que se pasa con `--inrou-host-receipt`.

Para un servicio ya desplegado, usa comandos limitados al servicio:

```bash
iroha soracloud service status \
  --service-name solswap_indexer_live \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud service rollback \
  --service-name solswap_indexer_live \
  --target-version 0.1.0 \
  --torii-url "$SORACLOUD_TORII_URL"
```

### Configuración y material secreto {#config-and-secret-material}

Las entradas de configuración y de secretos de Soracloud forman parte del estado autoritativo del despliegue. El despliegue, la actualización y la reversión fallan de forma cerrada cuando faltan vinculaciones de configuración o de secretos obligatorias, o cuando no son coherentes con los manifiestos activos.

```bash
iroha soracloud service config-set \
  --service-name solswap_indexer_live \
  --config-name indexer/public_config \
  --value-file ./config/public-config.json \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud service secret-set \
  --service-name solswap_indexer_live \
  --secret-name indexer/api_key \
  --secret-file ./secrets/api-key.envelope.json \
  --torii-url "$SORACLOUD_TORII_URL"
```

Usa la ayuda de la CLI para ver las opciones de credenciales exactas que exige tu perfil:

```bash
iroha soracloud service config-set --help
iroha soracloud service secret-set --help
```

## Inrou {#inrou}

Inrou es el entorno de ejecución HTTP alojado que usa Soracloud. Un nodo de Iroha con el entorno de ejecución integrado de Soracloud proyecta el estado admitido de Soracloud en un plan de materialización local, inicia las réplicas asignadas de los servicios alojados como servicios de loopback y comunica el estado de ejecución de las réplicas al modelo autoritativo. El alojamiento está desactivado de forma predeterminada. Un operador lo activa con `[soracloud_runtime.inrou] enabled = true` en un host que pueda ejecutar las máquinas virtuales invitadas.

Usa Inrou para cargas de trabajo que necesiten una interfaz HTTP en vivo, como las API de búsqueda y los controladores respaldados por una caché. Una réplica responde a solicitudes, pero no puede abrir conexiones de red salientes, así que no puede recopilar datos de otros sitios. Una respuesta `text/event-stream` solo funciona cuando la réplica se ejecuta en el nodo que recibe la solicitud. Una aplicación que deba funcionar a través de cualquier nodo debería usar sondeo en su lugar.

### Requisitos del entorno de ejecución {#runtime-requirements}

- El entorno de ejecución del manifiesto del contenedor debe ser `Inrou`.
- El plano de ejecución del manifiesto del servicio debe ser `HttpService`.
- `HttpService + Inrou` exige exactamente un `PersistentRootLeaseVolume` montado en `/`.
- Un servicio puede añadir hasta 32 volúmenes de datos. Cada uno se monta en `/var/lib/soracloud/volumes/<volume_name>`, y su nombre tiene 15 bytes como máximo.
- Cada volumen pertenece a una réplica. Las réplicas no comparten ningún disco, así que guarda en un servicio determinista el estado que necesiten todas.
- Un servicio tiene de una a cuatro réplicas, y cada réplica necesita su propio host.
- Los nodos de alojamiento de producción deberían anunciar capacidad real de Inrou en lugar de funcionar solo como proxy.

### Fragmento de manifiesto {#manifest-fragment}

El ejemplo siguiente muestra la forma de los dos manifiestos. Es un extracto, no un paquete de despliegue completo. `guest_images` necesita al menos un conjunto de instrucciones. `published_artifact` permanece como `null` hasta que el paso de publicación rellena el resumen del manifiesto y el ID de contenido de la imagen.

```jsonc
// container_manifest.json
{
  "schema_version": 1,
  "runtime": { "runtime": "Inrou", "value": null },
  "bundle_path": "/bundles/solswap-indexer.inrou",
  "entrypoint": "/app/bin/launch-indexer.sh",
  "args": [],
  "env": {
    "RUST_LOG": "info",
  },
  "inrou": {
    "schema_version": 1,
    "guest_images": {
      "x86_64": {
        "kernel_image_path": "/inrou/x86_64/vmlinux",
        "rootfs_image_path": "/inrou/x86_64/rootfs.ext4",
        "initrd_image_path": null,
        "published_artifact": null,
      },
      "aarch64": {
        "kernel_image_path": "/inrou/aarch64/vmlinux",
        "rootfs_image_path": "/inrou/aarch64/rootfs.ext4",
        "initrd_image_path": null,
        "published_artifact": null,
      },
    },
  },
  "lifecycle": {
    "start_grace_secs": 60,
    "stop_grace_secs": 30,
    "healthcheck_path": "/api/indexer/v1/health",
  },
}
```

```jsonc
// service_manifest.json
{
  "schema_version": 1,
  "service_name": "solswap_indexer_live",
  "service_version": "0.1.0",
  "execution_plane": { "execution_plane": "HttpService", "value": null },
  "replicas": 2,
  "route": {
    "host": "solswap-indexer.sora",
    "path_prefix": "/api/v1/search",
    "service_port": 8080,
    "visibility": { "visibility": "Public", "value": null },
    "tls_mode": { "tls": "Required", "value": null },
  },
  "lease_volumes": [
    {
      "volume_name": "root_disk",
      "kind": {
        "lease_volume": "PersistentRootLeaseVolume",
        "value": null,
      },
      "storage_class": { "storage_class": "Warm", "value": null },
      "mount_path": "/",
      "max_total_bytes": 8589934592,
    },
    {
      "volume_name": "index_state",
      "kind": { "lease_volume": "ServiceLeaseVolume", "value": null },
      "storage_class": { "storage_class": "Warm", "value": null },
      "mount_path": "/var/lib/soracloud/volumes/index_state",
      "max_total_bytes": 1073741824,
    },
  ],
}
```

En tiempo de ejecución, cada volumen arrendado montado se expone mediante variables de entorno derivadas del nombre del volumen:

```text
SORACLOUD_LEASE_VOLUME_ROOT_DISK_DIR
SORACLOUD_LEASE_VOLUME_ROOT_DISK_MOUNT_PATH
SORACLOUD_LEASE_VOLUME_INDEX_STATE_DIR
SORACLOUD_LEASE_VOLUME_INDEX_STATE_MOUNT_PATH
```

## SoraNet {#soranet}

SoraNet es una red de nodos de retransmisión situados entre un cliente y un servicio. Tiene dos usos: lecturas privadas de contenido público de SoraFS y una VPN de pago. Ambos están implementados, pero cerrados. El cliente y el nodo de retransmisión se niegan a abrir una conexión hasta que el transporte QUIC esté cualificado para su publicación, y no hay alternativa automática a una conexión directa.

### Lecturas privadas {#private-reads}

Una lectura privada obtiene un objeto público fijado en SoraFS a través de un nodo de retransmisión de entrada, uno intermedio y uno de salida. El nodo de entrada ve quién lee, y el de salida ve qué se lee. Ningún nodo ve por sí solo ambas cosas. Los tres nodos juntos, o un observador que compare los tiempos y el volumen en ambos extremos, todavía pueden relacionar al lector con el contenido. SoraNet no ofrece ninguna garantía contra el análisis de tráfico.

El libro mayor fija mediante un compromiso el directorio actual de nodos de retransmisión en el parámetro personalizado `soranet_directory_v1`. El cliente comprueba un directorio con una prueba de ese parámetro en un bloque finalizado y después conserva durante 30 días un pequeño conjunto de nodos de entrada, llamados nodos de guardia. De forma predeterminada usa dos nodos de guardia.

La CLI tiene tres pasos:

| Comando | Qué hace |
| --- | --- |
| `iroha app sorafs private-read evidence` | Reúne el directorio y su prueba de finalidad |
| `iroha app sorafs private-read update` | Verifica esas evidencias y actualiza el archivo local del directorio |
| `iroha app sorafs private-read fetch` | Lee un objeto a través de los nodos de retransmisión |

`fetch` recibe el resumen del manifiesto de confianza y un plan de fragmentos. Usa un circuito nuevo para el manifiesto y para cada grupo de fragmentos, realiza un protocolo de enlace híbrido autenticado con cada nodo de retransmisión y verifica los bytes que recibe. Un objeto puede tener hasta 64 MiB. Las aplicaciones de Rust pueden usar el crate `sorafs_orchestrator`.

Las llamadas directas a una puerta de enlace de SoraFS desde una CLI o un SDK rechazan las políticas `soranet-strict` y `upload-pq-only` antes de acceder a la red. Un `RoutePlan` solo identifica nodos de retransmisión candidatos.

### VPN de pago {#paid-vpn}

La VPN de pago transporta el tráfico IP de un cliente hasta la Internet pública a través de un solo nodo de retransmisión. Ese nodo es la salida. Su operador ve todos los destinos y puede relacionarlos con la dirección de red del cliente y con el pago, así que la VPN oculta el tráfico solo ante las redes anteriores a la salida.

1. El cliente lee las condiciones públicas en `GET /v1/vpn/profile` y solicita un precio con `POST /v1/vpn/quotes`.
2. El pagador bloquea el XOR del arrendamiento con `OpenVpnLeaseEscrow`.
3. `POST /v1/vpn/sessions` devuelve un tíquet para el nodo de retransmisión.
4. El cliente firma vales por lo que usa.
5. El operador envía `SettleVpnLease` para cobrar el importe usado y devolver el resto. Si el operador no liquida dentro del período de gracia, de 15 minutos de forma predeterminada, cualquiera puede enviar `RefundExpiredVpnLease` para devolver toda la comisión al pagador.

El libro mayor muestra quién pagó a qué operador, cuándo y cuánto, así como el total de bytes y el tiempo de servicio. Para la VPN que protege tu propia red de validadores, consulta [Redes privadas virtuales](/es/guide/security/vpn.md).

### Lista de verificadores de incentivos de retransmisión {#relay-incentive-verifier-roster}

La ingesta de incentivos para nodos de retransmisión falla de forma cerrada. Cuando `incentives.enable` es verdadero, `incentives.trusted_verifier_ids` debe contener al menos un ID de cuenta canónico. La lista nunca debe superar las 64 entradas, ni siquiera mientras los incentivos están deshabilitados. El entorno de ejecución la guarda como un conjunto ordenado determinista y rechaza las listas con una estructura no válida al iniciar el nodo de retransmisión.

Cada `RelayBandwidthProofV1` se decodifica con un presupuesto fijo de trama y de asignación de memoria, y debe consumir la trama completa. La cuenta verificadora de la prueba debe figurar en la lista configurada, y `RelayBandwidthProofV1::verify_signature()` debe completarse correctamente, antes de que el nodo de retransmisión bloquee o modifique su acumulador de rendimiento. Por tanto, un firmante que no es de confianza o una prueba manipulada o con una firma no válida no aporta ninguna medición y no puede producir una instantánea de incentivos.

## Disponibilidad de datos (DA) {#data-availability-da}

DA es la capa de evidencias de disponibilidad para cargas útiles demasiado grandes, demasiado sensibles para la privacidad o demasiado específicas de un servicio como para colocarlas directamente en el estado mundial. Registra compromisos deterministas y obligaciones de recuperación para que los validadores, las puertas de enlace y los clientes puedan acordar qué bytes se prometieron y qué política se aplica.

DA no sustituye a Kura ni a SoraFS:

- Kura almacena el flujo de bloques finalizados y los datos de recuperación del consenso.
- SoraFS almacena y sirve bytes direccionados por contenido, cargas útiles CAR y manifiestos.
- DA registra compromisos criptográficos, políticas de prueba, aperturas de pruebas e intenciones de fijación que permiten programar y auditar esos bytes y vincularlos con el estado del libro mayor.

Usa DA cuando una aplicación o un carril de Nexus necesite una garantía visible en el libro mayor de que los datos fuera de la cadena siguen siendo recuperables. Algunos ejemplos habituales son los compromisos de cargas útiles de carril para flujos de liquidación, las intenciones de fijación de SoraFS para contenido publicado, los paquetes de pruebas que deben conservarse para una verificación posterior y los artefactos de aplicación cuyo estado público debería ser un resumen criptográfico y no la carga útil completa.

### Ciclo de vida {#lifecycle}

| Etapa | Qué ocurre |
| --- | --- |
| Intención | El productor firma una solicitud de ingesta para un carril, una época y una secuencia. El nodo devuelve un recibo firmado con el alcance exacto de la fijación que pide aprobar al productor. |
| Compromiso | El productor firma ese alcance. Después, un bloque incluye un registro de compromiso y una intención de fijación, y todos los validadores comprueban ambos. |
| Almacenamiento | Los proveedores de SoraFS almacenan la carga útil y envían sus propios registros de finalización. |
| Consulta | Los clientes buscan intenciones de fijación con `FindDaPinIntentByTicket`, `FindDaPinIntentByManifest`, `FindDaPinIntentByAlias` o `FindDaPinIntentByLaneEpochSequence`. |

La ingesta de DA está cerrada hasta que la red define el parámetro personalizado `iroha:da_ingest_admission_policy_v1`, que enumera las cuentas que pueden publicar en cada carril y las épocas en las que pueden hacerlo. Lo define una cuenta con `CanSetParameters`. Ninguna plantilla de red distribuida lo define. Un flujo de [Taikai](#taikai) es la excepción: paga su propia admisión.

Un flujo típico de publicación respaldado por DA es:

1. Construye o recibe la carga útil fuera de la WSV, por ejemplo un archivo CAR de SoraFS o una carga útil de un carril de Nexus.
2. Envíala con `iroha app da submit` o con `POST /v1/da/ingest`. La primera solicitud devuelve un recibo con el estado `pending_pin_authorization`.
3. Comprueba el recibo, firma el alcance de fijación devuelto y vuelve a enviar la misma solicitud con esa firma. `iroha app da submit` realiza ambas solicitudes.
4. Espera un bloque que incluya el compromiso y la intención de fijación.
5. Consulta la intención de fijación o el compromiso resultantes antes de promover un alias, una prueba de liquidación o una ruta de puerta de enlace que dependa de la carga útil.

### Modelo algorítmico {#algorithmic-model}

DA convierte una carga útil en un compromiso criptográfico firmado, protegido contra repeticiones e indexado por bloque. Los algoritmos importantes son deterministas, de modo que los validadores y las puertas de enlace pueden volver a calcular los mismos resúmenes a partir de los mismos bytes.

1. **Canonizar la carga útil enviada.** Torii acepta una solicitud de ingesta con el ID de la red, `(lane_id, epoch, sequence)`, los bytes de la carga útil, los metadatos de compresión, el tamaño de fragmento, el perfil de borrado, la política de retención, la cuenta propietaria y la firma del remitente. Cuando se solicita, el nodo descomprime cargas útiles gzip, deflate o Zstandard, y después verifica que la longitud canónica en bytes sea igual a `total_size`. Una carga útil tiene 64 MiB como máximo.
2. **Validar los parámetros de carril y de fragmentos.** El carril debe existir en el catálogo de carriles de Nexus. `chunk_size` debe ser una potencia de dos entre 1 KiB y 2 MiB, y la carga útil puede tener como máximo 1024 fragmentos de origen. El perfil de borrado tiene de 1 a 64 fragmentos de datos, de 2 a 64 fragmentos de paridad y como máximo 64 franjas de paridad por fila. Todos los carriles usan el esquema de prueba `sorafs_por_blake3`, una prueba de recuperabilidad sobre el árbol de fragmentos BLAKE3.
3. **Aplicar la política de la red.** El nodo aplica los valores mínimos de replicación y retención configurados para la clase de blob. Los metadatos públicos deben permanecer en claro; los metadatos exclusivos de la gobernanza se cifran con la clave de metadatos de gobernanza configurada en el nodo antes de escribirse en el manifiesto.
4. **Fragmentar y calcular compromisos.** La carga útil canónica se fragmenta con un perfil de tamaño fijo derivado de `chunk_size`. Torii calcula el resumen criptográfico de la carga útil, la raíz del árbol de la prueba de recuperabilidad y los compromisos de cada fragmento. Los fragmentos de datos llevan compromisos BLAKE3 sobre sus bytes.
5. **Añadir compromisos de borrado.** Los fragmentos se agrupan en franjas de `data_shards`. Las celdas que faltan en la última franja se rellenan con ceros para calcular la paridad. La paridad RS(16) crea fragmentos de paridad por fila o globales; el valor opcional `row_parity_stripes` añade paridad de franjas por columnas en toda la matriz. Los compromisos de los fragmentos de paridad son resúmenes BLAKE3 de símbolos `u16` en formato little-endian.
6. **Construir el manifiesto.** `DaManifestV1` registra el carril, la época, la clase de blob, el códec, el resumen criptográfico de la carga útil, la raíz de fragmentos, el tamaño de fragmento, el perfil de borrado, la política de retención, la cotización del alquiler, los compromisos de los fragmentos, el compromiso IPA opcional, los metadatos y la hora de emisión. El tíquet de almacenamiento es determinista: el nodo calcula primero el hash de una plantilla de manifiesto con el tíquet vacío y después escribe esa huella como `storage_ticket` definitivo.
7. **Rechazar conflictos por repetición.** La clave contra repeticiones es `(lane_id, epoch, sequence, manifest_fingerprint)`. Un duplicado con la misma huella es idempotente. Se rechaza una secuencia obsoleta, o la misma secuencia con otra huella.
8. **Emitir artefactos firmados.** Torii calcula un compromiso PDP y firma un `DaIngestReceipt`. Una vez que el productor ha firmado el alcance de la fijación, Torii construye un `DaCommitmentRecord` y una intención de fijación, y pone ambos en cola para un bloque. El cursor de recibos avanza de forma monótona por cada `(lane_id, epoch)`.

Los registros de compromiso son lo que llevan los bloques. Un registro vincula:

- carril, época y secuencia
- ID de blob de quien hace la llamada y hash canónico del manifiesto
- esquema de prueba del carril
- raíz de fragmentos
- resumen criptográfico de PDP o de la prueba, cuando esté presente
- clase de retención y tíquet de almacenamiento
- firma de Torii que acusa recibo de la DA

Antes de que un bloque incorpore registros de DA, el proceso que monta el bloque valida el paquete:

- `(lane_id, epoch, sequence)` debe ser único dentro del paquete.
- Los hashes de manifiesto y los tíquets de almacenamiento deben ser distintos de cero y únicos dentro del paquete.
- El esquema de prueba del compromiso debe coincidir con la política configurada del carril.
- Los registros deben estar en orden canónico.
- Las intenciones de fijación se canonizan, se ordenan y se filtran por carril, hash del manifiesto, tíquet de almacenamiento, cuenta propietaria y reglas de colisión de alias.

La cabecera del bloque almacena hashes de las políticas de prueba, los compromisos y las intenciones de fijación de DA. El hash de compromisos cubre una versión, el número de registros y una raíz de Merkle. Las hojas son hashes de valores `DaCommitmentRecord` en codificación canónica Norito. Los nodos padre calculan el hash de los hijos izquierdo y derecho con una etiqueta de dominio distinta, y una hoja impar pasa sin cambios a la capa siguiente.

### Verificación de pruebas {#proof-verification}

`/v1/da/commitments/prove` puede generar una prueba de un compromiso de un bloque. La prueba contiene el compromiso, la altura del bloque, el índice en el paquete, el hash del paquete, la longitud del paquete, la raíz de Merkle y la ruta de hermanos. La verificación comprueba lo siguiente:

1. El hash del paquete de la prueba coincide con el hash de compromisos de DA de la cabecera del bloque.
2. La altura de bloque de la prueba coincide con la cabecera del bloque al que se hace referencia.
3. El índice está dentro de los límites, y la ruta de hermanos tiene la forma que exigen ese índice y esa longitud del paquete.
4. Las políticas de prueba coinciden con el hash de la cabecera del bloque, y la política del carril acepta el compromiso.
5. Al combinar la ruta de hermanos desde la hoja del compromiso se reconstruye la raíz proporcionada.
6. La versión, la longitud del paquete y la raíz producen juntas el hash de compromisos de DA que figura en la cabecera del bloque.

Esto prueba que un compromiso de disponibilidad concreto se incluyó en la carga útil de un bloque concreto; no prueba que todas las réplicas estén en línea. La recuperabilidad real se comprueba por separado mediante descargas de los proveedores de SoraFS y comprobaciones de prueba de recuperabilidad.

### Interacción con el consenso {#consensus-interaction}

El consenso tiene su propia regla de disponibilidad de datos para los bloques, independiente de los registros de DA de esta página. Un validador vota por un bloque solo cuando tiene el cuerpo completo del bloque, y los nodos que firmaron un certificado sirven ese cuerpo a cualquier nodo al que le falte. Ningún ajuste desactiva esto. Consulta [Disponibilidad de datos y recuperación de la carga útil](/es/blockchain/consensus.md#data-availability-and-payload-recovery).

### Notas para operadores {#operator-notes}

Para descubrir las rutas, empieza por el documento OpenAPI del nodo:

```bash
curl -fsS "$TORII_URL/openapi.json" \
  | jq '.paths | keys[] | select(startswith("/v1/da/"))'
```

Usa la [referencia de consultas](/es/reference/queries.md#nexus-data-availability-and-packages) para conocer los nombres actuales de las consultas de DA, y la [plantilla de configuración del nodo](/es/reference/peer-config/) para los límites de ingesta, muestreo, auditoría y recuperación de `[nexus.da]` a nivel de aplicación, además de los límites locales de bloques y colas de Sumeragi.

## SoraFS {#sorafs}

SoraFS es la infraestructura de almacenamiento descentralizado y direccionado por contenido. Empaqueta bytes en fragmentos deterministas, archivos CAR y manifiestos de Norito que vinculan raíces de contenido, perfiles de fragmentación, políticas de fijación y atestaciones de gobernanza. Los proveedores de almacenamiento anuncian su capacidad y la disponibilidad del contenido, mientras que las puertas de enlace verifican los manifiestos y los compromisos de los fragmentos antes de servir el contenido.

Entre los usos típicos de SoraFS están los recursos estáticos de aplicaciones, las compilaciones de documentación, los paquetes de zona, las referencias a modelos o artefactos y los paquetes de evidencia de gobernanza. El modelo de datos de Iroha expone eventos de la puerta de enlace de SoraFS y una consulta [`FindSorafsProviderOwner`](/es/reference/queries.md#nexus-data-availability-and-packages) para averiguar el propietario de un proveedor.

### Perfil de la red de pruebas Taira {#taira-testnet-profile}

Taira es la red de pruebas pública canónica de SoraFS. Su perfil de validador incluido en el repositorio usa la cadena `fc56984b-2be7-431d-840e-21514d1883f0` y el discriminante de cadena `369`. El `NetworkId` se deriva del génesis firmado, así que un reinicio de Taira puede cambiarlo aunque la etiqueta de la cadena siga siendo la misma. Nunca lo derives del UUID de la cadena. Lee el valor que sirve el endpoint:

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/capabilities \
  | jq '{network_id, network_prefix}'
```

Compáralo con un valor de un perfil de despliegue de confianza antes de firmar nada. La configuración efectiva de SoraFS en Taira es:

- URL base de la puerta de enlace: `https://taira.sora.org`
- URL de Torii para fijaciones: de `https://taira-validator-1.sora.org` a `https://taira-validator-4.sora.org`
- capacidades de descubrimiento: `torii_gateway`, `chunk_range_fetch` y `potr_mldsa`
- origen de contenido aislado: `https://{cid}.sorafs.taira.sora.org/{path}`
- política pública de fijación: sin permiso previo y sujeta al pago de una comisión, con `require_council_signatures = false`

```toml
[sorafs.storage]
enabled = false
max_capacity_bytes = 2684354560

[sorafs.discovery]
discovery_enabled = true
known_capabilities = ["torii_gateway", "chunk_range_fetch", "potr_mldsa"]

[sorafs.discovery.admission]
enabled = true

[sorafs.discovery.publish]
gateway_base_url = "https://taira.sora.org"
pin_torii_urls = [
  "https://taira-validator-1.sora.org",
  "https://taira-validator-2.sora.org",
  "https://taira-validator-3.sora.org",
  "https://taira-validator-4.sora.org",
]

[sorafs.gateway]
require_manifest_envelope = true
enforce_admission = true
enforce_capabilities = true

[sorafs.gateway.untrusted_hosting]
enabled = true
path_gateway_redirect = true
redirect_html_only = true

[sorafs.gateway.untrusted_hosting.cid_host_suffixes]
live = "sorafs.sora.org"
taira = "sorafs.taira.sora.org"

[sorafs.repair]
enabled = false
claim_ttl_secs = 900
heartbeat_interval_secs = 60
max_attempts = 3
worker_concurrency = 4

[sorafs.gc]
enabled = false
interval_secs = 900
max_deletions_per_run = 500
retention_grace_secs = 86400

[gov.sorafs_pin_policy]
require_council_signatures = false
```

Los tres valores de nivel superior de la puerta de enlace y las tablas `[sorafs.repair]` y `[sorafs.gc]` son valores predeterminados heredados; todos los demás valores del extracto son explícitos en el perfil de Taira incluido en el repositorio. Cada solicitud atendida debe llevar un sobre de manifiesto, superar la admisión del proveedor y usar una capacidad anunciada.

Los validadores de Taira tienen deshabilitados el almacenamiento, la reparación y la recolección de basura integrados de SoraFS. Su capacidad configurada sigue formando parte de la comprobación del presupuesto de disco del validador; no significa que el validador sea un proveedor de almacenamiento. Usa `GET /v1/sorafs/storage/peers?limit=4` para leer los destinos de puerta de enlace y de fijación configurados actualmente antes de una prueba.

La configuración del esquema de Taira acepta las claves de sufijo de host CID `live` y `taira`. Los manifiestos de la red de pruebas pública, las comprobaciones de origen y las pruebas en navegador deberían usar `sorafs.taira.sora.org`, para que su origen quede visiblemente vinculado a Taira; no interpretes que la clave `live` se acepte como una recomendación de publicar contenido de prueba en un origen que parece de producción. Otros despliegues deben usar su propia identidad de red, sus claves de gobernanza, sus endpoints de fijación y su política de capacidad y reparación.

### Puertas de enlace públicas para CID locales y sitios {#public-local-cid-and-site-gateways}

Todos los nodos de Torii con SoraFS habilitado montan estas rutas públicas anónimas, incluso cuando no se compila la API de aplicaciones opcional:

| Método y endpoint | Propósito |
| ---------------------------------- | -------------------------------------------------------------------- |
| `GET /.well-known/sorafs/manifest` | Devuelve el manifiesto que selecciona el host canónico de la solicitud |
| `GET /v1/sorafs/cid/{cid}` | Devuelve metadatos locales acotados del manifiesto y entradas de archivos de un CID |
| `GET /sorafs/cid/{cid}` | Sirve el documento raíz de un sitio local direccionado por contenido |
| `GET /sorafs/cid/{cid}/{*path}` | Sirve una ruta normalizada, o un rango de bytes acotado, dentro de ese CID |

Estas rutas nunca aceptan `x-sorafs-stream-token` ni `x-sorafs-token-id`. La presencia de cualquiera de las dos cabeceras hace que la solicitud sea incorrecta. Un manifiesto canónico que ya esté en el almacén local autoritativo del nodo es la capacidad pública de lectura; un fallo de caché no autoriza a obtener el contenido de un proveedor remoto. Las rutas protegidas de CAR y de fragmentos de los proveedores siguen siendo interfaces de protocolo independientes y autenticadas.

Antes de leer bytes, Torii valida la codificación canónica, las restricciones semánticas, el resumen criptográfico y el CID raíz del manifiesto local. Después exige la identidad autoritativa del proveedor local, la admisión de la gobernanza y las comprobaciones de cumplimiento normativo y de retirada, sujetas a la gobernanza, del manifiesto, el CID y el proveedor. La política de límites de frecuencia y de bloqueo de la puerta de enlace usa la dirección efectiva del cliente y solo tiene en cuenta las direcciones reenviadas si llegan por proxies de confianza configurados. Si falta el estado de política, cumplimiento, retirada, identidad o admisión, la operación falla de forma cerrada.

Cada solicitud mantiene de principio a fin un permiso de la puerta de enlace pública; el límite para todo el proceso es de 64 lecturas simultáneas, y las solicitudes que lo superan devuelven `503 Service Unavailable` y `Retry-After: 1`. Las respuestas de manifiesto tienen un máximo de 16 MiB, las listas de archivos devuelven 50 entradas de forma predeterminada y 500 como máximo, y un archivo completo o un único rango de bytes tiene un máximo de 8 MiB. El análisis de la consulta depende de la compilación. La compilación `app_api` que se distribuye acepta un `limit` decodificado como entero sin signo de 32 bits, ignora las demás claves de la consulta, hace que prevalezca el último `limit` repetido y ajusta el valor al intervalo `1..=500`. Una compilación con características mínimas, sin `app_api`, acepta un único par canónico `limit=1..500` y rechaza las formas desconocidas, repetidas, con codificación porcentual o no canónicas. Envía exactamente un par `limit=<1..500>` para obtener un comportamiento portable entre compilaciones. Los CID, los hosts, las rutas y las cabeceras de rango siguen siendo canónicos y de un solo valor en ambas compilaciones. El contenido activo HTML, CSS, JavaScript, SVG, XML, PDF o Wasm solo se sirve desde un origen aislado configurado y derivado del CID (o se redirige a él), lo que impide que un origen compartido de puerta de enlace por rutas ejecute contenido que no es de confianza.

### Impugnaciones de moderación {#moderation-challenges}

La economía de las impugnaciones de moderación de SoraFS es estado de consenso. La política activa indica el activo de votación de la gobernanza y las cuentas de gobernanza que se usan para el depósito en garantía y la penalización. Cada impugnación exige exactamente 150 unidades de ese activo; al presentarla, la fianza pasa de forma atómica al depósito en garantía. Un caso rechaza un identificador de impugnación duplicado, una segunda impugnación de la misma cuenta o un resumen criptográfico de evidencia reutilizado, sin cambiar los saldos ni los contadores de impugnaciones. Una vez abierto un caso, su instantánea completa de la política es la autoritativa para la financiación y la liquidación. Una revisión posterior de la configuración de gobernanza o de la política activa no puede cambiar el activo, las cuentas de custodia, la fianza, la penalización ni el período de gracia de ese caso.

La fecha límite para presentar impugnaciones y la fecha límite para resolverlas son distintas. La gobernanza dispone de exactamente 24 horas tras el cierre de las presentaciones para aceptar o rechazar una impugnación pendiente. Las impugnaciones pendientes bloquean la revelación de las papeletas solo hasta esa fecha límite de resolución:

- una impugnación aceptada detiene el caso y devuelve la fianza completa;
- una impugnación rechazada permite que el caso continúe, envía el 25% de la fianza a la cuenta que recibe las penalizaciones (redondeado hacia abajo según la precisión del activo de votación) y devuelve el resto; y
- una impugnación sin resolver vence después del período de gracia, no detiene el caso y devuelve la fianza completa.

`ExpireSorafsModerationChallenge` no requiere permisos y es idempotente para una impugnación que ya ha vencido. La finalización del caso realiza la misma liquidación por vencimiento como medida de respaldo, así que la ausencia del keeper, el proceso de mantenimiento, no puede dejar fondos bloqueados ni mantener bloqueadas las revelaciones. Cada liquidación es atómica: si falla cualquier tramo de devolución o de penalización, se revierte la liquidación completa.

Cada impugnación pendiente contribuye al pasivo agregado de su saldo exacto de activo y depósito en garantía. Las transferencias ordinarias, las quemas, los movimientos por lotes y otras salidas de la custodia del protocolo, incluida una ruta SCCP que se solape, deben dejar esa reserva combinada totalmente respaldada. Solo la liquidación tipada de devolución y penalización de la impugnación puede consumir su principal. Las cuentas y las definiciones de activos se conservan mientras el estado de moderación actual o histórico las necesite para validar o liquidar la custodia, incluso después de rotar la política activa.

### Publicar y verificar la finalización {#publish-and-verify-completion}

Usa el ejemplo de despliegue con una puerta de enlace configurada explícitamente con `sorafs.gateway.require_manifest_envelope = false` para fijaciones de pago que se aprueban automáticamente. Siguen aplicándose las comprobaciones de pago, admisión, capacidad, cumplimiento y finalidad.

El valor predeterminado `require_manifest_envelope = true` exige un sobre cuyo resumen criptográfico exacto se haya registrado con un `ApprovePinManifest` correcto. La aprobación nativa verifica la lista de miembros y el quórum del consejo activo configurado. La verificación local del contenido no sustituye la aprobación del consejo.

`--manifest-signatures-out=PATH` en `sorafs_manifest_builder` exige un archivo de semilla en tiempo de ejecución, accesible solo para su propietario, mediante `--council-signing-key-file=PATH` (32 bytes Ed25519 sin procesar). Firma el resumen criptográfico del manifiesto canónico final, por separado de las firmas incorporadas sobre el manifiesto sin firmar. Conserva los bytes JSON aprobados exactos para las solicitudes a la puerta de enlace. La custodia por software autenticada no necesita un HSM; la firma generada no demuestra por sí sola la aprobación.

Compila el publicador desde el crate del orquestador y usa una configuración de cliente para la red prevista:

```bash
cargo build -p sorafs_orchestrator --features cli-orchestrator --bin sorafs_cli

sorafs_cli deploy \
  --payload=./dist \
  --name=site \
  --client-config=./secrets/publisher.toml \
  --finality-checkpoint=./trust/checkpoint.to \
  --provider-url=https://provider-a.example.org/ \
  --provider-url=https://provider-b.example.org/ \
  --provider-url=https://provider-c.example.org/ \
  --gateway-base-url=https://gateway.example.org/ \
  --out-dir=artifacts/site \
  --summary-out=artifacts/site.deploy.receipt.json
```

El punto de control es un `SumeragiFinalityCheckpoint` canónico obtenido por un canal autenticado de forma independiente. Su `network_id`, derivado del génesis, debe coincidir con la configuración del cliente. Un punto de control devuelto por un endpoint de publicación que no es de confianza no es un ancla de confianza. El punto de control debe indicar un bloque confirmado antes de la afirmación de publicación, y debe tener una antigüedad máxima de 256 épocas de validadores. `/v1/sorafs/publish/proof` devuelve la prueba solo a la cuenta que firmó la afirmación, así que el publicador no necesita un permiso de lectura de todo el libro mayor. Sí necesita los permisos de fijación y el saldo para comisiones que exige la red. El punto de control compacto conserva el génesis firmado, la lista de miembros inicial seleccionada, el extremo certificado de la cadena y como máximo dos decisiones predecesoras; la verificación comprueba los certificados de confirmación incluidos y la `chain` configurada.

`deploy` verifica las afirmaciones nativas de asignación y de finalización obtenidas mediante desafío, prepara fragmentos de origen de tamaño limitado, espera a que terminen todas las finalizaciones nativas asignadas y verifica el resumen criptográfico y la longitud de cada recurso empaquetado de la puerta de enlace. Conserva en el directorio de salida la prueba de asignación, la prueba de finalización y el punto de control sucesor verificado. Una transacción enviada, un resultado HTTP satisfactorio o una consulta del manifiesto no demuestran por sí solos que la publicación se haya completado. La publicación tiene un plazo límite de diez minutos de forma predeterminada; `--client-deadline-secs` acepta de 60 a 86 400 segundos. El manifiesto generado vence 48 horas después de crearse, a menos que elijas otro vencimiento. El almacenamiento posterior sin conexión no renueva ese vencimiento. Los comandos de nivel inferior `car pack`, `manifest build` y `manifest submit` producen artefactos o envían el registro, pero no realizan esta verificación completa.

Con `--name=site`, el directorio de salida contiene `site.car`, `site.plan.json` y `site.manifest.to`. Los archivos de prueba son `publication.assigned.proof.to` y `publication.completed.proof.to`, cada uno junto al archivo `.assertion.to` correspondiente. No modifiques el directorio de origen hasta que termine el comando, porque `deploy` lo vuelve a leer mientras prepara los fragmentos.

`sorafs_cli manifest build` sin conexión requiere `--pin-retention-epoch=UNIX_SECS`; `iroha app sorafs toolkit pack` requiere `--retention-epoch=UNIX_SECS`. Proporciona un vencimiento Unix absoluto y positivo, posterior al registro finalizado previsto más el SLA completo de ingesta. Estos comandos no leen el reloj, de modo que la salida sigue siendo determinista.

### Incorporación y recuperación de proveedores {#provider-bootstrap-and-recovery}

La admisión inicial se autentica en el génesis firmado mediante `InitializeSorafsProviderAdmissionV1`, que vincula a la red real el material del proveedor independiente de la red. La admisión, la renovación y la revocación posteriores usan la gobernanza nativa del Parlamento. Un anuncio local o la configuración del operador no conceden la admisión. Los proveedores también necesitan capacidad aprobada por la gobernanza, reservas con fondos, el propietario y la política de finalización actuales, y permiso para completar asignaciones.

El daemon estándar admite la custodia por software autenticada. Selecciónala con `sorafs.storage.provider_ingest_runtime.native_completion_credential`, un archivo de clave privada con ruta absoluta y accesible solo para su propietario, que corresponda a la vinculación pública configurada y al propietario nativo del proveedor. Usa credenciales separadas para el consenso del validador y para los roles de transacción `proof_outcome`, `repair`, `reserve` y `orderbook`; sus vinculaciones aceptan `software_credential`. Los puntos de control en el sistema de archivos proporcionan durabilidad ante caídas del proceso y excluyen escritores simultáneos. La recuperación sigue autenticando la reproducción del libro mayor finalizado; los archivos de software no proporcionan un sello de hardware contra reversiones.

Las subidas del publicador usan `/v1/sorafs/publish/source` y permanecen preparadas fuera del índice de servicio hasta que la ingesta ordinaria verifica el CAR completo y los compromisos. El valor opcional `native_source_origins` permite que los nodos asignados descarguen los fragmentos verificados de uno en uno mediante `/v1/sorafs/provider/source`. La reparación usa la configuración independiente `sorafs.repair.source` y `/v1/sorafs/repair/source`, que exige un arrendamiento de reparación actual y autorizado. Ambas rutas de origen exigen la admisión actual, el permiso, la asignación o el arrendamiento nativos exactos y la ascendencia finalizada, antes y después de leer la carga útil. Los orígenes de producción usan HTTPS; el uso de HTTP sin cifrar se limita a direcciones de loopback numéricas explícitas para redes locales.

El ajuste opcional `[sorafs.repair.recovery]` permite que `iroha3d` solicite reemplazos de las réplicas originales indicadas cuando el libro mayor certifica que una reparación ha fallado o se ha escalado. Usa una cuenta independiente con `CanIssueSorafsReplicationOrder`. Mientras su diario privado esté intacto, este emisor realiza como máximo un intento de envío por réplica. Revisa a mano los resultados inciertos. Emitir una orden no confirma que la ingesta se haya completado correctamente.

Para el reemplazo automático, el informe de reparación y su envío al libro mayor deben producirse en un segundo posterior al de la finalización de la réplica original. Revisa a mano los informes anteriores o del mismo segundo. El emisor comprueba la admisión certificada actual del proveedor de reserva y de al menos un proveedor que conserve una copia completada. Durante la recuperación, el receptor vuelve a comprobar la autorización de cada nodo que proporcionó metadatos o fragmentos verificados, incluidos los nodos alternativos.

Al reiniciar, las cargas útiles ausentes o dañadas conservan los metadatos autenticados del manifiesto y siguen sin estar disponibles para descargas ni para pruebas. La reparación nativa solo levanta la cuarentena después de reconstruir la carga útil y verificar sus compromisos. La recolección de basura sigue la autoridad de retención finalizada; el acceso reciente, un dato volátil, no concede retención. Una puerta de enlace que acepta tokens de flujo debe registrar todas las solicitudes que admite. Para ello requiere además que estén configurados los proveedores de cuota atómica, de secuenciador y de reputación del entorno de ejecución. Los firmantes nativos por software no cumplen por sí solos estos requisitos.

### Empaquetar, compilar y enviar {#pack-build-and-submit}

El siguiente ejemplo, que modifica el estado, usa un endpoint de fijación, un mínimo de replicación y una política de gobernanza de Taira. Define `TAIRA_NETWORK_ID` con la identidad que comprobaste en [Perfil de la red de pruebas Taira](#taira-testnet-profile). Usa una cuenta de la red de pruebas con fondos y un archivo de clave desechable que solo pueda leer su propietario. Taira admite fijaciones sin permiso previo y sin firmas del consejo, pero aun así cobra la comisión fijada por la gobernanza.

```bash
sorafs_cli car pack \
  --input=./dist \
  --car-out=artifacts/site.car \
  --plan-out=artifacts/site.chunk-plan.json \
  --summary-out=artifacts/site.car-summary.json

: "${TAIRA_AUTHORITY:?set a funded Taira I105 account}"
: "${TAIRA_NETWORK_ID:?set the verified Taira network ID}"
export TAIRA_PIN_TORII_URL=https://taira-validator-1.sora.org
export TAIRA_PRIVATE_KEY_FILE="${TAIRA_PRIVATE_KEY_FILE:-./secrets/taira-authority.ed25519}"
export TAIRA_RETENTION_EPOCH=$(( $(date -u +%s) + 172800 ))

sorafs_cli manifest build \
  --summary=artifacts/site.car-summary.json \
  --manifest-out=artifacts/site.manifest.to \
  --manifest-json-out=artifacts/site.manifest.json \
  --pin-min-replicas=1 \
  --pin-storage-class=warm \
  --pin-retention-epoch="$TAIRA_RETENTION_EPOCH"

sorafs_cli manifest submit \
  --manifest=artifacts/site.manifest.to \
  --chunk-plan=artifacts/site.chunk-plan.json \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --network-id="$TAIRA_NETWORK_ID" \
  --authority="$TAIRA_AUTHORITY" \
  --private-key-file="$TAIRA_PRIVATE_KEY_FILE" \
  --summary-out=artifacts/site.manifest.submit.json \
  --response-out=artifacts/site.manifest.submit.body
```

La época de retención debe quedar más allá de la ventana de ingesta de 24 horas; de lo contrario, el libro mayor rechaza la fijación. El ejemplo conserva el contenido durante dos días.

`manifest submit` necesita `/v1/sorafs/pin/register`. Si el nodo de destino no ofrece esa ruta, el comando falla.

### Verificar y obtener {#verify-and-fetch}

Torii resuelve `/routing/v1/providers/{cid}` y `/routing/v1/peers/{peer_id}` en línea con el estado certificado del libro mayor y los anuncios actuales de los proveedores. Las respuestas llevan `Cache-Control: no-store`. Solicita una ruta nueva cada vez.

La tupla de descarga protegida es específica de cada proveedor. Obtén el ID del proveedor y su URL base anunciada en el catálogo de proveedores de Taira, y obtén la clave de la puerta de enlace y el token de flujo mediante el proceso de admisión de ese proveedor. Estos valores no son ajustes de almacenamiento del validador. Los validadores de Taira incluidos en el repositorio tienen desactivado el almacenamiento integrado, así que no uses la URL de fijación de un validador en lugar de la URL de un proveedor.

```bash
sorafs_cli proof verify \
  --manifest=artifacts/site/site.manifest.to \
  --car=artifacts/site/site.car \
  --payload=./dist \
  --chunk-plan=artifacts/site/site.plan.json \
  --summary-out=artifacts/site.verify.json

sorafs_cli fetch \
  --plan=artifacts/site/site.plan.json \
  --manifest-id=<manifest-digest-hex> \
  --provider name=primary,provider-id=<provider-id-hex>,gateway-key=<gateway-public-key-hex>,base-url=https://gateway.example.org/,stream-token="$(cat provider.token)" \
  --output=artifacts/site.fetch.tar \
  --json-out=artifacts/site.fetch.json
```

`proof verify` necesita `--payload` con el directorio de origen original cuando el contenido empaquetado incluye más de un archivo.

### Comprobaciones de prueba de recuperabilidad {#proof-of-retrievability-checks}

Los operadores pueden inspeccionar, exportar y comunicar los resultados de las pruebas de recuperabilidad. El flujo de procesamiento de pruebas de la red programa los desafíos; la CLI muestra sus resultados.

```bash
sorafs_cli por status \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --manifest=<manifest-digest-hex> \
  --status=failed \
  --limit=20

sorafs_cli por report \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --week=<YYYY-Www> \
  --format=json
```

## SoraDNS {#soradns}

SoraDNS es la capa determinista de nombres para los servicios y el contenido de SORA. Normaliza los nombres, ancla en Iroha las actualizaciones del directorio de resolutores y distribuye mediante SoraFS paquetes firmados de zonas o de resolutores. Los resolutores y las puertas de enlace verifican los documentos de atestación de los resolutores antes de confiar en los metadatos de descubrimiento.

Para el acceso desde el navegador, SoraDNS deriva los hosts de puerta de enlace a partir de un FQDN registrado. El host personalizado registrado sigue siendo el origen canónico de la aplicación, mientras que los perfiles de puerta de enlace desplegados exponen para ese origen rutas de navegador y rutas alternativas de Torii.

### Formatos de host {#host-forms}

| Forma | Ejemplo | Propósito |
| ---------------------- | ---------------------------------------------- | --------------------------------------------------------- |
| Origen personalizado | `https://<fqdn>/<path>` | URL canónica de la aplicación, registrada en los manifiestos y las notas de la versión |
| Puerta de enlace de Taira para navegadores | `https://<fqdn>.mon.taira.sora.net/<path>` | Puerta de enlace pública para navegadores de un alias activo |
| Ruta alternativa de Torii | `https://taira.sora.org/soradns/<fqdn>/<path>` | Ruta de depuración y alternativa de Torii para un alias activo |
| Puerta de enlace con hash canónico | `<base32(blake3(name))>.gw.sora.id` | Identidad determinista de la puerta de enlace y verificación de GAR |

La ruta alternativa `/soradns/<alias>/...` no es la URL pública preferida. Las herramientas, los manifiestos de aplicación y la configuración del frontend deberían preferir el propio host personalizado. Si un alias no está activo en Taira, la puerta de enlace para navegadores o la ruta alternativa pueden devolver `404` o fallar en TLS antes de que empiece el enrutamiento de la aplicación.

### Derivar los hosts de la puerta de enlace {#derive-gateway-hosts}

```ts
import {
  deriveSoradnsGatewayHosts,
  hostPatternsCoverDerivedHosts,
} from '@iroha/iroha-js'

const derived = deriveSoradnsGatewayHosts('docs.sora')
console.log(derived.canonicalHost)
console.log(derived.prettyHost)

const taira = deriveSoradnsGatewayHosts('solswap-indexer.sora', {
  prettySuffix: 'mon.taira.sora.net',
})
console.log(taira.prettyHost)

const patterns = [
  derived.canonicalHost,
  derived.canonicalWildcard,
  derived.prettyHost,
]
console.log(hostPatternsCoverDerivedHosts(patterns, derived))
```

Las cargas útiles GAR deberían cubrir el host con hash canónico, el comodín canónico y el host legible seleccionado.

### Obtener una instantánea del directorio de resolutores {#fetch-a-resolver-directory-snapshot}

```bash
curl -i "$TORII_URL/v1/soradns/directory/latest"

soradns-resolver directory fetch \
  --record-url "$TORII_URL/v1/soradns/directory/latest" \
  --directory-url https://gateway.example.org/soradns/directory.json \
  --builder-public-key <directory-builder-public-key> \
  --expected-root <directory-merkle-root> \
  --output ./state/soradns-directory

soradns-resolver rad verify \
  ./state/soradns-directory/rad/<resolver-id>.norito
```

La clave del constructor y la raíz esperada son tus anclas de confianza. Tómalas de una decisión de gobernanza publicada, no del nodo que estás comprobando.

Las puertas de enlace deberían rechazar los resolutores cuyo documento de atestación falte, haya vencido, no esté firmado o no esté anclado en la última raíz de Merkle del directorio. En una red en la que todavía no se ha publicado ningún directorio de resolutores, `/v1/soradns/directory/latest` puede devolver `404` aunque la ruta esté habilitada.

Con el ejecutor integrado, las instrucciones que publican un directorio, administran los firmantes de versiones y revocan resolutores solo se ejecutan en el génesis. Una red que necesite cambiar su directorio más tarde debe instalar un ejecutor que las admita.

### Delegación de DNS público {#public-dns-delegation}

La derivación de hosts de SoraDNS no sustituye la delegación DNS habitual de Internet. Si un nombre DNS público debe apuntar a una puerta de enlace de SoraDNS:

- para subdominios, publica un CNAME que apunte al host legible seleccionado
- para nombres de dominio raíz, usa ALIAS/ANAME o registros A/AAAA que apunten a las IP anycast de la puerta de enlace
- mantén el host con hash canónico bajo el dominio de puertas de enlace de SoraDNS para las comprobaciones de GAR

## Alojamiento de contenido {#content-hosting}

El alojamiento de contenido almacena un pequeño paquete estático en el libro mayor, y Torii sirve sus archivos. Úsalo para una página o un conjunto de documentos pequeños que deba guardar cada nodo. Usa [SoraFS](#sorafs) para cualquier contenido más grande. Un paquete es un archivo tar de 1 MiB y 128 archivos como máximo de forma predeterminada, y su ID es el hash BLAKE2b del archivo tar.

```bash
iroha app content pack --root ./dist --bundle-out site.tar --manifest-out site.json
iroha app content publish --root ./dist
curl -fsS "$TORII_URL/v1/content/<bundle-id>/index.html"
```

Las respuestas llevan un `ETag` y admiten rangos de bytes. El manifiesto define las reglas de caché y quién puede leer: todos, los titulares de un rol o la cuenta que corresponde a un UAID.

Con el ejecutor integrado, `PublishContentBundle` solo se ejecuta en el génesis hasta que la gobernanza activa la adición `iroha.permission.content_publish.v1`. A partir de entonces, una cuenta también necesita una concesión directa de `CanPublishContentBundle`. Consulta [Gobernanza y actualizaciones del entorno de ejecución](/es/blockchain/governance.md).

## Kaigi {#kaigi}

Kaigi se ocupa de la parte de una llamada que corresponde al libro mayor: quién es el anfitrión, quién puede unirse, quién es miembro y cuánto servicio se usó. El libro mayor, los validadores y Torii no transportan audio ni video, así que cada aplicación aporta su propio transporte multimedia. La ruta multimedia cifrada a través de un nodo de retransmisión de SoraNet está cerrada por la misma razón que [SoraNet](#soranet).

```bash
iroha app kaigi create --domain <domain-id> --call-name daily-sync \
  --host <host-account>
iroha app kaigi invite --help
iroha app kaigi join --help
iroha app kaigi end --help
```

Una llamada usa una de dos políticas de sala. En una sala autenticada, la opción predeterminada, cada miembro necesita una invitación del anfitrión. En una sala pública, un participante se une con su propia firma. Una llamada tiene como máximo 4096 miembros a la vez y dura 24 horas como máximo.

Una llamada también tiene un modo de privacidad. `Transparent` no necesita ninguna prueba. `ZkRosterV1` exige una prueba de conocimiento cero para cada acción. Ninguno de los dos modos oculta quién firmó una transacción ni cuándo.

Los miembros pueden pagar una llamada una vez que la gobernanza activa la adición `iroha.kaigi.sessions.v1`:

1. El anfitrión fija un precio por minuto y una ventana de reclamación con `SetKaigiTariffV1`. El precio no puede cambiar durante la llamada.
2. Un miembro deposita fondos con `FundKaigiUsageV1`. El depósito es lo máximo que puede perder el miembro.
3. Durante la llamada, el miembro firma vales por el servicio que ha recibido.
4. El anfitrión envía el vale más reciente con `ClaimKaigiUsageV1`.
5. El resto se devuelve al miembro con `RefundKaigiUsageV1`.

Sin esta adición, un anfitrión puede registrar el uso con `RecordKaigiUsage`, pero no se mueven fondos. Para crear un cliente, consulta [Integrar la autorización de Kaigi en una aplicación de JavaScript](/es/guide/tutorials/kaigi.md).

## Taikai {#taikai}

Taikai publica una emisión en directo como segmentos multimedia firmados que los espectadores pueden comprobar. Cualquiera puede abrir un flujo. El publicador lo paga con una transacción ordinaria con comisión, y el hash de esa transacción identifica el flujo.

1. `iroha app taikai open-stream` envía la transacción de apertura.
2. Un codificador escribe en un directorio fragmentos CMAF, que son porciones cortas de video o audio.
3. `iroha app taikai ingest watch` empaqueta cada fragmento en un archivo CAR y un sobre firmado, y después lo envía mediante `/v1/da/ingest`.
4. Un espectador comprueba la firma del publicador, el manifiesto y el archivo empaquetado antes de reproducir un segmento.

```bash
iroha app taikai open-stream --event-id global-keynote --stream-id stage-a

iroha app taikai ingest watch \
  --source-dir ./fragments \
  --event-id global-keynote \
  --stream-id stage-a \
  --rendition-id 1080p \
  --track-kind video \
  --codec av1-main \
  --bitrate-kbps 8000 \
  --resolution 1920x1080 \
  --stream-transaction-hash <opening-transaction-hash> \
  --publish-da \
  --operator-public-key <node-receipt-public-key>
```

`iroha app taikai bundle` empaqueta un solo segmento. Un recibo `published` confirma que el nodo receptor almacenó el segmento. No prueba que otros proveedores tengan una copia. La [especificación del sobre de segmento](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/taikai_segment_envelope.md) define los formatos.

## FHE y UAID {#fhe-and-uaid}

Un ID de cuenta universal (UAID) vincula una cuenta con sus reclamaciones de identificadores y con sus derechos en cada espacio de datos. El cifrado totalmente homomórfico (FHE) permite que un servicio calcule con valores cifrados. Esta versión implementa los UAID. No ofrece FHE: el perfil de cifrado BFV disponible es inseguro, así que todas las redes excepto la red de pruebas Taira rechazan el estado, las políticas y los trabajos de FHE. Taira los acepta solo con una clave de prueba pública. Usa FHE en Taira solo con datos sintéticos, porque cualquiera puede descifrarlos.

### ID de cuenta universales {#universal-account-ids}

Una cuenta puede reclamar un número de teléfono o una dirección de correo electrónico sin escribir el valor en el libro mayor. El propietario de la política envía el valor normalizado a un nodo, el nodo deriva un `OpaqueAccountId` y firma un recibo, y `ClaimIdentifier` vincula ese recibo al UAID de la cuenta de destino. Tanto el propietario como el nodo ven el valor. Consulta [RAM-LFE](/es/blockchain/ram-lfe.md) para conocer los pasos y el modelo de confianza.

El UAID es el ancla de identidad y capacidades en torno a ese flujo. En el modelo de datos, `UniversalAccountId` se basa en un hash y se muestra como `uaid:<hash>` con 64 dígitos hexadecimales en minúsculas. Los analizadores solo aceptan esta forma. `Account` y `NewAccount` incluyen los campos opcionales `uaid` y `opaque_ids`. El registro en el entorno de ejecución impone un índice de uno a uno entre UAID y cuenta, rechaza los identificadores opacos duplicados o en conflicto y rechaza los identificadores opacos sin un UAID. Cada vez que cambia la vinculación de una cuenta con UAID, el entorno de ejecución reconstruye las vinculaciones de espacios de datos del directorio de espacios para ese UAID.

Los manifiestos del directorio de espacios asocian capacidades a un UAID. Un `AssetPermissionManifest` indica el UAID, el espacio de datos, la época de activación y, de forma opcional, la de vencimiento, así como entradas ordenadas de permiso o denegación delimitadas por espacio de datos, programa, método, activo y rol de AMX. En la evaluación prevalece la denegación: la primera denegación que coincide rechaza la solicitud; si no hay ninguna, el último permiso candidato que coincide se comprueba con el límite de importe que exista. Publica, haz vencer y revoca estos manifiestos con `iroha app space-directory manifest`. El firmante necesita uno de estos permisos:

| Permiso | Alcance |
| --- | --- |
| `CanPublishSpaceDirectoryManifest` | Todos los manifiestos de un espacio de datos |
| `CanPublishSpaceDirectoryManifestForUaid` | Un UAID en un espacio de datos |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | Las cuentas vinculadas a un dominio de alias en un espacio de datos |

### Estado cifrado de los servicios {#encrypted-service-state}

El estado de los servicios de Soracloud acepta valores en texto claro y valores que el cliente cifró antes de enviarlos. Los esquemas siguientes describen cargas de trabajo de FHE. Puedes construirlos y validarlos en local, y usarlos en Taira dentro de los límites indicados arriba:

| Esquema | Qué controla |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `SoraStateBindingV1` con `FheCiphertext` | Declara que los valores bajo un prefijo de clave de estado son textos cifrados con FHE. |
| `FheParamSetV1` | Indica el esquema, el backend, la cadena de módulos, el grado del polinomio, el número de slots, el nivel de seguridad previsto, el ciclo de vida y el resumen criptográfico de los parámetros. |
| `FheExecutionPolicyV1` | Limita el tamaño del texto cifrado, el tamaño del texto en claro, el número de entradas y salidas, la profundidad de multiplicación, las rotaciones, las operaciones de bootstrapping y el modo de redondeo. |
| `FheGovernanceBundleV1` | Asocia un conjunto de parámetros con una política de ejecución para la validación de la admisión. |
| `FheJobSpecV1` | Describe trabajo determinista `Add`, `Multiply`, `RotateLeft` o `Bootstrap` sobre claves de estado y compromisos de textos cifrados. |
| `CiphertextQuerySpecV1` | Consulta el estado que contiene solo textos cifrados por servicio, vinculación, prefijo de clave, límite de resultados, nivel de metadatos y prueba de inclusión opcional. |
| `DecryptionRequestV1` | Solicita la divulgación de un compromiso de texto cifrado según una política de autoridad de descifrado. |

`FheJobSpecV1::validate_for_execution` comprueba que el trabajo, la política de ejecución y el conjunto de parámetros concuerden antes de la admisión. También aplica reglas específicas de cada operación: la suma y la multiplicación necesitan al menos dos entradas, la rotación y el bootstrapping necesitan exactamente una, y la profundidad solicitada, el número de rotaciones, el número de operaciones de bootstrapping, el número de entradas, los bytes de carga útil y el tamaño determinista de la salida deben respetar los límites de la política. Los resultados de las consultas de textos cifrados no deben devolver filas en claro.

El UAID no es el texto cifrado ni la propia política de FHE. Es el ancla estable de capacidades de la cuenta que se usa para encontrar la cuenta, las reclamaciones de identificadores opacos y las vinculaciones del directorio de espacios que autorizan un flujo de servicio o de espacio de datos. Los esquemas de FHE rigen por separado la admisión y la ejecución de cargas útiles cifradas mediante conjuntos de parámetros, políticas de ejecución, compromisos de textos cifrados y políticas de autoridad de descifrado.

Entre las interfaces de Torii pertinentes están:

- `/v1/identifier-policies`
- `/v1/identifiers/resolve`
- `/v1/accounts/{account_id}/identifiers/claim-receipt`
- `/v1/identifiers/receipts/{receipt_hash}`
- `/v1/accounts/{uaid}/portfolio`
- `/v1/space-directory/uaids/{uaid}`
- `/v1/space-directory/uaids/{uaid}/manifests`
- `/v1/soracloud/fhe/job/run`
- `/v1/soracloud/ciphertext/query`
- `/v1/soracloud/decrypt/request`

Los esquemas hacen explícito el límite de los metadatos públicos: pueden ser visibles las vinculaciones de UAID, los registros de identificadores opacos, el ciclo de vida de los manifiestos, los resúmenes de las claves de estado, los tamaños de los textos cifrados, los compromisos de los textos cifrados, los nombres de las políticas, las versiones de los conjuntos de parámetros, las operaciones de los trabajos, las claves de estado de salida y los metadatos de las solicitudes de divulgación. Los identificadores en claro, el estado descifrado, las entradas y salidas de los modelos y las claves secretas de FHE quedan fuera de estos registros de consulta públicos.

## Lista de verificación operativa {#operational-checklist}

- Confirma las familias de servicios generadas con `/openapi.json` en el nodo de Torii de destino, y comprueba directamente las rutas públicas locales de CID y las rutas well-known de SoraFS.
- Trata como artefactos sensibles para la gobernanza los manifiestos de despliegue de Soracloud, los manifiestos de SoraFS, los registros del directorio de resolutores de SoraDNS, los registros del directorio de nodos de retransmisión de SoraNet y las intenciones de fijación o los compromisos de disponibilidad de DA.
- Usa el mismo perfil de SORA Nexus en todos los validadores de una red.
- Mantén en los manifiestos los volúmenes raíz y de datos de Inrou, en lugar de depender de rutas improvisadas locales del nodo.
- Usa la verificación de pruebas de SoraFS antes de promover alias de contenido.
- Supervisa el estado de los cuerpos de bloque de Sumeragi y la recuperación de cargas útiles que faltan, los rechazos de las puertas de enlace de SoraFS, la vigencia de los RAD de SoraDNS y la salud de la implantación en Soracloud.
- Para usar la red de pruebas pública, usa el perfil de Taira y empieza por [Conectarse a los espacios de datos de SORA Nexus](/es/get-started/sora-nexus-dataspaces.md).

Consulta también:

- [Endpoints de Torii](/es/reference/torii-endpoints.md)
- [Filtros de eventos de datos](/es/blockchain/filters.md#data-event-filters)
- [Referencia de consultas](/es/reference/queries.md#nexus-data-availability-and-packages)
- [Configuración canónica del validador de Taira en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/configs/soranexus/taira/config.toml)
