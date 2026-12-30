---
translation_locale: es
translation_source: /reference/torii-endpoints.md
translation_source_hash: 92f1c015ccdae1468b145a452012d711498d4a060c164b75ad1a9518046ffdaf
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Endpoints de Torii {#torii-endpoints}

Torii es la puerta de enlace HTTP, SSE y WebSocket de Iroha 3. Ofrece tanto las API orientadas al libro mayor como los endpoints de operador.

Las reglas actuales del protocolo son:

- el formato binario canónico es **Norito**
- los puntos de acceso que ofrecen ambas representaciones responden en JSON cuando la solicitud no tiene encabezado `Accept` o solo incluye los rangos `*/*` o `application/*` con una calidad distinta de cero; envíe `Accept: application/x-norito` para Norito
- las métricas se exponen en formato Prometheus

Usa esta página para encontrar la familia de rutas de una tarea, las credenciales que necesita y las reglas comunes a todas las rutas. En la [consola de la API de Torii](/es/reference/torii-api-console.md) se enumeran todas las operaciones documentadas con sus parámetros y esquemas.

Para conocer los detalles del formato, la negociación de contenido, los indicadores de diseño, los hashes de esquema y las recomendaciones sobre Norito RPC, consulta la [referencia de Norito](/es/reference/norito.md).

## Endpoints comunes {#common-endpoints}

| Endpoint | Formato | Propósito |
| ---------------------------------------- | -------------- | -------------------------------------------------------------------- |
| `POST /v1/pipeline/transactions` | Norito o JSON | Enviar una transacción firmada; `202` significa admitida, no ejecutada |
| `GET /v1/pipeline/transactions/status` | Norito o JSON | Leer el estado de procesamiento de un hash de transacción |
| `POST /v1/pipeline/transactions/batch` | Norito | Enviar varias transacciones firmadas independientes en una sola solicitud |
| `POST /v1/pipeline/transactions/details` | Norito o JSON | Leer el registro completo de una transacción con una consulta firmada |
| `POST /v1/fees/quote` | JSON | Cotizar la intención de comisión de una transacción sin firmar |
| `POST /v1/query` | Norito o JSON | Enviar una consulta firmada |
| `GET /v1/events/ws` | WebSocket | Suscribirse a flujos de eventos |
| `GET /v1/events/sse` | SSE | Suscribirse a flujos de eventos por SSE |
| `GET /v1/blocks/stream` | WebSocket | Transmitir bloques confirmados |
| `GET /v1/peers` | Norito o JSON | Nodos en línea; requiere una firma de operador |
| `GET /livez` | Texto | Solo indica que el proceso está activo; no implica que el protocolo esté listo |
| `GET /readyz` | Texto | Listo cuando la admisión de consenso y la custodia de balizas están disponibles; `503` durante el arranque Fast de emergencia o cuando un puente ISO 20022 configurado no puede conservar los registros de auditoría |
| `GET /health` | Texto | Confirma que Torii responde a las solicitudes; no comprueba si el nodo está listo |
| `GET /v1/api/version`            |Texto|Versión canónica del formato de transmisión de bloques firmados; `503` antes del génesis|
| `GET /status`                    | Norito o JSON | Estado de diagnóstico de alto nivel |
| `GET /metrics` | Prometheus | Endpoint de recopilación para Prometheus |
| `GET /v1/schema` | JSON | Número de tipos del modelo de datos de cada clase, con 64 nombres de tipo de muestra |
| `GET /openapi.json` | JSON | Documento OpenAPI de las rutas HTTP activas de Torii |
| `GET /v1/parameters` | JSON | Instantánea de los parámetros del nodo |
| `GET /v1/node/capabilities` | JSON | Metadatos de las capacidades y del modelo de datos del nodo |
| `GET /v1/accounts/capabilities` | JSON | Identidad de la red y algoritmos de firma, que se pueden leer sin una cuenta |
| `GET /v1/time/now` | JSON | Instantánea de la hora de la red con desfase y nivel de confianza |
| `GET /v1/time/status` | JSON | Diagnósticos de sincronización de la hora; requiere una firma de operador |

`/readyz` devuelve `Ready` cuando la admisión de consenso está disponible. Devuelve `503` mientras el controlador de consenso no existe o está detenido, cuando el nodo funciona en el modo de emergencia Fast o cuando un puente ISO 20022 habilitado no puede guardar sus registros de auditoría. Usa `/readyz` para controlar el paso del tráfico y `/livez` para decidir los reinicios.

Las rutas SSE responden a `Accept: text/event-stream`:

```http
Accept: text/event-stream
```

Una solicitud que solo acepta otro tipo de contenido se rechaza con `406`. Si el flujo no se puede abrir, por ejemplo porque falló la autenticación, Torii devuelve un sobre de error JSON normal con su propio código de estado. Los flujos de eventos y de bloques no conservan ningún registro de reproducción para `Last-Event-ID`: `/v1/events/sse` y `/v1/events/ws` entregan solo los eventos que ocurren después de la suscripción, mientras que `/v1/blocks/stream` continúa desde la altura de bloque que indica su solicitud de suscripción. Los clientes WebSocket ofrecen el subprotocolo `iroha-norito-v1`. Consulta la [receta para recibir eventos](/es/cookbook/stream-events.md) para ver un cliente completo.

`/openapi.json` es la especificación generada de las rutas del esquema, no un inventario completo de rutas. Un nodo omite las operaciones que su compilación no incluye, y algunas rutas montadas, como la puerta de enlace pública de SoraFS y la de las aplicaciones alojadas, no aparecen en el documento. Genera los clientes de rutas a partir del documento de un nodo en funcionamiento. Usa la [consola de la API de Torii](/es/reference/torii-api-console.md) para cargar ese documento, probar rutas JSON, copiar solicitudes curl y generar código de cliente a partir del esquema actual.

Cada operación de OpenAPI basada en el catálogo incluye un objeto `x-iroha-route-auth`. Las herramientas MCP basadas en el catálogo exponen la misma información como `_meta["iroha/routeAuth"]`. Ambas proyecciones contienen `schemaVersion`, `stableRouteId`, `authentication` y `admission`. Trata la versión `1` como un formato exacto: rechaza un `schemaVersion` no admitido en lugar de adivinar cómo deben interpretarse sus etiquetas de autenticación o admisión. Los metadatos de la ruta describen el límite de la solicitud; no sustituyen las credenciales que exige ese límite.

## Resumen de la autenticación {#authentication-at-a-glance}

La etiqueta `authentication` indica qué credenciales espera una ruta:

| `authentication` | Qué envía quien llama |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `unauthenticated` | Nada específico de la ruta |
| `torii_default` | Nada de forma predeterminada; una cabecera `x-api-token` cuando el nodo define `torii.require_api_token` |
| `canonical_account_signature` | Las [cabeceras de cuenta de la aplicación](#app-account-request-protocol) de una cuenta registrada |
| `optional_canonical_account_signature` | Nada para los espacios de datos públicos, o las cabeceras de cuenta de la aplicación para incluir los espacios de datos restringidos que la cuenta puede leer |
| `canonical_signed_body` | Un cuerpo que ya está firmado, como una transacción o una consulta firmada |
| `operator_signature` | Las [cabeceras de operador](#operator-request-protocol) de una clave incluida en la lista de permitidos |
| `operator_credential_exchange` | Datos de inscripción o de inicio de sesión de WebAuthn para las rutas de sesión de operador |
| `onboarding_token` | Un token específico en `x-iroha-onboarding-token`, para la incorporación patrocinada de cuentas |
| `identity_bound_signature` | Una firma de tipo operador hecha con la clave de un validador concreto o de un auditor aprobado por la gobernanza |
| `protocol_handshake` | Credenciales definidas por el protocolo, como un token de sesión de Connect o un token de flujo de SoraFS |
| `manifest_conditional_content` | Nada para un paquete de contenido público, o las cabeceras de cuenta de la aplicación para un paquete restringido por rol o por patrocinador |
| `nested_route_authentication` | Las credenciales de la ruta que selecciona una llamada a una herramienta MCP, incluidas en los argumentos de la herramienta |

El token de API es un control de todo el nodo. Cuando está habilitado, se aplica además de las credenciales de la tabla. La raíz de un espacio de datos privado independiente siempre exige un token de API.

## Probar rutas activas de Taira {#try-live-taira-routes}

La red de pruebas pública Taira expone la misma interfaz JSON de Torii que usan los clientes de aplicación para la exploración de solo lectura. Estos comandos no requieren claves:

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TAIRA_ROOT/status" \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS "$TAIRA_ROOT/openapi.json" \
  | jq -r '.paths | keys[]' \
  | grep '^/v1/' \
  | head -n 20

curl -fsS -H 'Accept: application/json' \
  "$TAIRA_ROOT/v1/node/capabilities" \
  | jq '{abi_version, data_model_version, query: .query.aggregate.supported_resources}'
```

Prueba a leer recursos del estado mundial actual:

```bash
curl -fsS "$TAIRA_ROOT/v1/domains?limit=5" \
  | jq -r '.items[].id'

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=5" \
  | jq -r '.items[] | [.id, .name, .total_quantity] | @tsv'
```

Si una ruta pública de la red de pruebas devuelve `502`, agota el tiempo de espera o informa de que la cola está saturada, trátalo como un problema de disponibilidad del endpoint y vuelve a intentarlo más tarde antes de depurar el código de tu cliente.

## Endpoints de consenso y del entorno de ejecución {#consensus-and-runtime-endpoints}

Todas las rutas de Sumeragi que aparecen a continuación exigen la firma de solicitud del operador. Todas, salvo las de evidencias, requieren también una compilación con telemetría habilitada y un [perfil de telemetría](#telemetry-profiles) que las exponga.

| Endpoint | Formato | Propósito |
| --------------------------------- | -------------- | ------------------------------------------------------- |
| `GET /v1/sumeragi/status` | Norito o JSON | Estado autoritativo del consenso, propiedad del reductor |
| `GET /v1/sumeragi/diagnostics` | JSON | Diagnósticos no autoritativos del flujo de procesamiento, la cola y los carriles |
| `GET /v1/sumeragi/status/sse` | SSE | Flujo continuo del estado autoritativo del consenso |
| `GET /v1/sumeragi/lanes` | Norito o JSON | Carriles confirmados y la instancia de cada carril en este nodo |
| `GET /v1/sumeragi/consensus-keys` | JSON | Claves de consenso activas |
| `GET /v1/sumeragi/bls-keys` | JSON | Claves de consenso BLS activas |
| `GET /v1/sumeragi/params` | JSON | Parámetros actuales de Sumeragi en la cadena |
| `GET /v1/sumeragi/evidence` | JSON | Registros de evidencias, con filtro opcional en la cadena de consulta |
| `GET /v1/sumeragi/evidence/count` | JSON | Número de registros de evidencias |

La ronda, el líder, el bloqueo y la altura confirmada actuales son campos de la instantánea de estado. Para verificar la finalidad desde fuera del conjunto de validadores, usa las pruebas de `/v1/bridge/finality/*` en lugar de los diagnósticos de operador.

Una actualización del entorno de ejecución es un conjunto de cambios aprobado por la gobernanza. Las rutas siguientes nunca activan ninguno: preparan borradores de propuestas y atestaciones para firmarlos localmente, y la red aplica un conjunto de cambios aprobado en su altura de entrada en vigor.

| Endpoint | Autenticación | Propósito |
| --------------------------------------- | ------------------ | ----------------------------------------------------------------------------------- |
| `GET /v1/runtime/abi/active` | Firma de la cuenta | Versión activa de la ABI de IVM |
| `GET /v1/runtime/abi/hash` | Ninguna | Hash activo de la ABI de IVM |
| `GET /v1/runtime/metrics` | Firma de la cuenta | Instantánea de métricas del entorno de ejecución |
| `GET /v1/runtime/release` | Firma de operador | La versión de este nodo y si puede ejecutar las selecciones actual y programada |
| `GET /v1/runtime/upgrades` | Firma de operador | Selección confirmada del entorno de ejecución y todos los conjuntos de cambios registrados |
| `POST /v1/runtime/upgrades/draft` | Firma de operador | Preparar el borrador del conjunto de cambios que activa una incorporación incluida en esta versión |
| `POST /v1/runtime/upgrades/propose` | Firma de operador | Preparar el borrador de la propuesta al Parlamento de SORA que programa un conjunto de cambios |
| `POST /v1/runtime/upgrades/attest/{id}` | Firma de operador | Preparar el borrador de la declaración de este validador de que su versión es compatible con un conjunto de cambios programado |
| `POST /v1/runtime/upgrades/cancel/{id}` | Firma de operador | Preparar el borrador de la propuesta que retira un conjunto de cambios programado |
| `POST /v1/runtime/migrations/draft` | Firma de operador | Preparar el borrador de un paso de una migración de almacenamiento |
| `GET /v1/runtime/containments` | Firma de operador | Contenciones de emergencia y su estado |
| `GET /v1/runtime/boundaries` | Firma de operador | Límites del historial: ancla de adopción, mínimos de inicio y puntos de control |
| `GET /v1/runtime/checkpoint/package` | Firma de operador | Descriptor del paquete de punto de control que este nodo ofrece a un nodo nuevo |

## Familias de rutas de aplicaciones y SORA Nexus {#app-and-sora-route-families}

Cuando Torii se compila con el conjunto de características para aplicaciones, expone familias JSON adicionales para exploradores, servicios de SORA, flujos de puentes, pruebas y almacenamiento. La compilación estándar del nodo incluye ese conjunto de características, pero una familia solo da respuestas útiles cuando la red tiene el estado o el servicio correspondiente.

`/openapi.json` describe las rutas registradas en el catálogo generado de la API de aplicaciones; es autoritativo para las entradas que contiene, no para todas las rutas que monta el proceso. En particular, las rutas públicas locales de CID y las rutas well-known de SoraFS se montan fuera de ese documento generado y deben sondearse directamente.

Las tablas siguientes agrupan todas las familias por tarea. "Cuenta" significa las [cabeceras de cuenta de la aplicación](#app-account-request-protocol); "cuenta opcional" significa que una solicitud sin firmar solo ve los espacios de datos públicos; "operador" significa las [cabeceras de operador](#operator-request-protocol), y "ninguna" significa que solo se aplica el token de API de todo el nodo. En la [consola de la API](/es/reference/torii-api-console.md) se enumeran las demás rutas de cada familia.

Las rutas cuyos nombres contienen `draft`, `prepare`, `plan`, `propose` o `instructions` devuelven una instrucción o una transacción sin firmar para que quien llama la compruebe y la firme localmente. Torii nunca acepta una clave privada.

### Cuentas, nombres e identidad {#accounts-names-and-identity}

| Familia de rutas | Autenticación | Propósito y rutas principales |
| ---------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/v1/accounts/*` | Cuenta opcional | Listar cuentas y leer los activos, el historial, las transacciones, los roles y los permisos de una cuenta; `/v1/accounts/{uaid}/portfolio` suma los saldos de todas las cuentas de un ID de cuenta universal |
| `/v1/accounts/{account_id}/signing-key` | Ninguna | Leer la clave de firma fuera de la cadena que registró una cuenta, si existe |
| `/v1/accounts/onboard/*` | Token de incorporación | Crear una cuenta cuyas comisiones paga un patrocinador; `/v1/accounts/onboarding/readiness` informa de si el servicio está listo |
| `/v1/accounts/faucet/*` | Desafío de prueba de trabajo | Solicitar fondos de prueba en una red que tiene un faucet; empieza por `/v1/accounts/faucet/puzzle` |
| `/v1/accounts/recovery/*` | Cuenta | Definir guardianes y proponer, aprobar, cancelar o finalizar la sustitución de un controlador perdido |
| `/v1/aliases/*` | Cuenta; cuenta opcional para `resolve` y `by-account` | Resolver alias de cuenta y planificar la configuración, la renovación y la renovación automática de los alias |
| `/v1/sns/*` | Ninguna | Leer los nombres de SORA Name Service y las políticas de sufijos |
| `/v1/identifiers/*`, `/v1/identifier-policies` | Cuenta para resolver; ninguna para políticas y recibos | Resolver un identificador cifrado, como un número de teléfono, para obtener una cuenta según una política publicada |
| `/v1/multisig/*` | Cuenta | Proponer, aprobar, cancelar y consultar propuestas multifirma |
| `/v1/roles` | Cuenta opcional | Listar los roles y sus permisos |
| `/v1/space-directory/*` | Cuenta opcional para leer; cuenta para preparar borradores | Leer los manifiestos que vinculan un ID de cuenta universal a espacios de datos, o preparar sus borradores |

### Activos y pagos {#assets-and-payments}

| Familia de rutas | Autenticación | Propósito y rutas principales |
| --------------------------------------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `/v1/domains` | Cuenta opcional | Listar y consultar dominios |
| `/v1/assets/*` | Cuenta opcional; cuenta para `transfer` | Leer definiciones de activo, titulares y movimientos, resolver alias de activos y preparar o enviar una transferencia |
| `/v1/nfts`, `/v1/rwas` | Cuenta opcional | Listar y consultar NFT y lotes de activos del mundo real |
| `/v1/nft-offers/*` | Ninguna | Leer ofertas de venta de NFT de un solo uso y si el mercado nativo de NFT está disponible |
| `/v1/bonds/*` | Ninguna | Leer los bonos y los derechos de sus titulares |
| `/v1/confidential/assets/{definition_id}/transitions` | Ninguna | Leer las transiciones de política de un activo confidencial |
| `/v1/controls/asset-transfer/query` | Cuenta | Leer los controles de congelación y de límite que se aplican a una transferencia de activos |
| `/v1/repo/agreements` | Ninguna para la lista; cuenta para consultar | Listar los acuerdos de recompra |
| `/v1/subscriptions/*` | Ninguna para leer; cuenta para modificar | Leer planes y suscripciones, registrar el uso, cobrar, pausar, reanudar o cancelar |
| `/v1/retail/recipients/*` | Cuenta | Buscar al destinatario de un pago mediante las rutas bancarias que configuró el operador |
| `/v1/fees/quote`, `/v1/fee-sponsor-programs/by-id`, `/v1/fee-sponsor-enrollments/by-id` | Cuenta | Cotizar la intención de comisión de una transacción y leer los programas de patrocinio de comisiones y sus inscripciones |
| `/v1/validation-fee/*` | Cuenta | Cotizar las comisiones de validación y leer el estado mensual, los extractos, los recibos y las propuestas de gobernanza de la cuenta |
| `/v1/kagemusha/*` | Cuenta | Inscribir una billetera de efectivo sin conexión y recuperar sus recibos de recarga y la finalidad del libro mayor |
| `/v1/iso20022/*` | Operador, además de un rol de participante o de auditoría | Enviar [mensajes ISO 20022](#iso-20022-bridge) y hacer su seguimiento |

### Transacciones, historial y pruebas {#transactions-history-and-proofs}

| Familia de rutas | Autenticación | Propósito y rutas principales |
| --------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/v1/pipeline/*` | Cuerpo firmado para enviar; ninguna para `status`; operador para recuperación y comprobación previa | Enviar transacciones y seguirlas por el flujo de procesamiento |
| `/v1/transactions/query` | Cuenta opcional | Consultar las transacciones confirmadas, de la más reciente a la más antigua |
| `/v1/explorer/*` | Cuenta opcional; cuenta para `metrics` | [Vistas del explorador](#ledger-visibility-and-explorer-cursors) de cuentas, activos, dominios, bloques, transacciones e instrucciones, con flujos SSE |
| `/v1/ledger/*` | Ninguna para `headers`, `state` y `state-proof`; cuenta para los bloques y las pruebas de bloque | Leer cabeceras de bloque, raíces de estado y pruebas de que una entrada pertenece a un bloque |
| `/v1/bridge/finality/*` | Ninguna | Leer pruebas y paquetes de finalidad que puede verificar un cliente ajeno al conjunto de validadores |
| `/v1/proofs/*` | Ninguna para una sola prueba; cuerpo firmado para consultar; operador para `retention` | Leer los registros de las pruebas verificadas |
| `/v1/zk/*` | Ninguna para claves, pruebas y etiquetas; cuenta para lo demás | Leer claves de verificación y registros de pruebas, guardar adjuntos de pruebas y verificar un lote de pruebas |
| `/v1/privacy/*` | Cuenta para `capabilities`; credencial de emisor para la emisión | Leer las capacidades de los protocolos de privacidad y emitir credenciales anónimas cuando el despliegue configura un emisor |
| `/v1/triggers/*` | Operador para `completed`; ninguna para las pruebas del ciclo de vida | Leer las ejecuciones completadas de los disparadores y los testigos de su ciclo de vida |
| `/v1/amx/debit-approval/{height}` | Cuenta con `CanReadAllLedgerData` | Probar la aprobación de débito de una transacción atómica entre espacios de datos en una altura |

### Contratos, gobernanza y aplicaciones {#contracts-governance-and-applications}

| Familia de rutas | Autenticación | Propósito y rutas principales |
| --------------------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `/v1/contracts/*` | Cuenta opcional para actividad, eventos y resúmenes agregados; ninguna para `state`; cuenta para lo demás | Llamar, simular, ejecutar vistas e inspeccionar [contratos inteligentes](/es/blockchain/smart-contracts.md) |
| `/v1/gov/*` | Cuenta para la mayoría de las rutas; ninguna para las papeletas anónimas | Leer referéndums, bloqueos y recuentos, preparar borradores de propuestas y transiciones del Parlamento y emitir papeletas; `/v1/gov/stream` transmite las novedades |
| `/v1/ministry/agenda/proposals/*` | Cuenta | Preparar borradores de propuestas de agenda para el Ministerio de Información y leerlas |
| `/v1/musubi/*` | Cuenta | Consultar el registro de paquetes de Musubi en `queries/` y construir sus instrucciones en `instructions/` |
| `/v1/games/*` | Ninguna | Leer los perfiles de juego admitidos, las sesiones y las pruebas de sesión |
| `/v1/ram-lfe/*` | Ninguna para las políticas; cuenta para ejecutar | Ejecutar [programas de función oculta](/es/blockchain/ram-lfe.md#torii-routes) y verificar sus recibos |
| `/v1/soracles/*` | Ninguna | Leer las fuentes de datos de oráculos, su historial y la atestación DeFi más reciente |
| `/v1/connect/*` | Tokens de sesión de Connect | Crear sesiones de [Iroha Connect](/es/cookbook/wallet-connect.md) entre una aplicación y una billetera y retransmitir sus tramas WebSocket |
| `/v1/kaigi/*` | Consulta [Sesiones de Kaigi](#kaigi-sessions) | Leer registros de reuniones, metadatos de señalización y el estado de los nodos de retransmisión |
| `/v1/notify/devices` | Cuenta | Registrar o eliminar un dispositivo para notificaciones push |
| `/v1/webhooks/*` | Operador | Registrar, listar o eliminar webhooks |
| `/v1/mcp` | La de la ruta de la herramienta seleccionada | Ofrecer rutas de Torii como herramientas de Model Context Protocol; el perfil predeterminado es `read_only` y oculta las rutas de operador |

### SORA Nexus, puentes y almacenamiento {#nexus-bridges-and-storage}

| Familia de rutas | Autenticación | Propósito y rutas principales |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `/v1/nexus/*` | Ninguna para el ciclo de vida, el staking y los carriles públicos; cuenta o firma vinculada a una identidad para la liquidación privada | Leer el ciclo de vida de los espacios de datos, los validadores, el stake y las recompensas pendientes; preparar operaciones de staking; realizar liquidaciones e intercambios privados |
| `/v1/sccp/*` | Ninguna | Leer los clientes ligeros, los comités, los mensajes, las pruebas, los controles y el estado de preparación de la gobernanza de SCCP |
| `/v1/da/*` | Ninguna para manifiestos, compromisos y políticas; cuenta para ingerir o probar | Ingerir cargas útiles de [disponibilidad de datos](/es/blockchain/sora-nexus-services.md) y probar o verificar sus compromisos |
| `/v1/sorafs/*` | Depende de la tarea | Fijar, publicar, reparar y auditar contenido almacenado; descubrir proveedores; seguir apelaciones, moderación, facturación e informes de transparencia |
| `/routing/v1/*` | Ninguna | Buscar los proveedores de un ID de contenido o las direcciones de un nodo |
| `/sorafs/cid/{cid}`, `/.well-known/sorafs/manifest` | Ninguna | Servir contenido de SoraFS desde este nodo |
| `/v1/evidence/*` | Cuenta de un miembro del jurado, auditor o revisor asignado | Ver evidencias de moderación de SoraFS con una sesión de tiempo limitado, retenciones legales y un registro de accesos |
| `/v1/soracloud/*` | Cuenta; ninguna para el descubrimiento público | Desplegar y operar servicios, aplicaciones, agentes, modelos y trabajos de entrenamiento de SoraCloud |
| `/v1/content/{bundle}/{path}` | Depende del manifiesto del paquete | Servir un archivo de un paquete de contenido en la cadena |
| `/api/*`, `/v1/app-api/*`, `/v1/api/cid/*` | La define el servicio alojado | Dirigir solicitudes a una aplicación alojada en SoraCloud |
| `/v1/soradns/directory/*` | Ninguna | Leer el directorio de resolutores de SoraDNS más reciente y sus eventos |
| `/v1/vpn/*` | Cuenta; ninguna para `profile` | Cotizar y abrir sesiones de VPN de SoraNet y leer sus recibos |
| `/v1/soranet/privacy/*` | Operador | Recopilar telemetría de los nodos de retransmisión sin comprometer la privacidad |

SCCP es el protocolo entre cadenas de SORA. Sus rutas solo leen el estado confirmado; una transferencia necesita una ruta que el Parlamento haya activado, y el protocolo no está cualificado para uso en producción.

### Operación de nodos {#node-operation}

| Familia de rutas | Autenticación | Propósito y rutas principales |
| ------------------------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `/v1/node/*` | Ninguna para `capabilities`; operador o cuenta para las proyecciones | Leer la versión de la ABI, la versión del modelo de datos y las capacidades de consulta del nodo |
| `/v1/configuration`, `/v1/policy` | Operador | Leer la configuración activa del nodo y su política de admisión |
| `/v1/operator/auth/*` | WebAuthn, u operador para gestionar credenciales | Inscribir claves de seguridad de operador y abrir [sesiones de operador](#operator-request-protocol) |
| `/v1/telemetry/*` | Ninguna | Leer la instantánea más reciente de telemetría de los nodos o recibir en vivo la telemetría de la red |
| `/v1/sumeragi/*`, `/v1/runtime/*` | Consulta [consenso y entorno de ejecución](#consensus-and-runtime-endpoints) | Observar el consenso y preparar actualizaciones del entorno de ejecución |
| `/v1/debug/*`, `/debug/pprof/profile` | Operador | Inspeccionar la caché de pruebas entre espacios de datos; el análisis de rendimiento de CPU necesita una compilación con la característica `profiling-endpoint` |

### Límites de lectura del estado del procesamiento {#pipeline-status-read-limits}

`GET /v1/pipeline/transactions/status` puede rechazar una lectura por los límites de recursos:

- **413, `history_read_exceeds_request_budget`:** un elemento necesario del historial supera el presupuesto de la solicitud. `details.field` identifica el recurso, `details.actual` la cantidad necesaria y `details.expected` el límite. La respuesta no incluye ninguna indicación de reintento; repetir la misma solicitud con el mismo presupuesto no resuelve este límite.
- **429:** la capacidad de lectura local impidió completar la operación. Espera lo que indiquen `Retry-After` y el valor correspondiente de `details.retry_after_seconds` antes de reintentar.

Ninguno de los dos rechazos demuestra que la transacción no exista ni que haya un resultado de ejecución terminal.

## Consultas de colecciones {#collection-queries}

Las rutas que listan una colección, como `/v1/accounts`, `/v1/assets/definitions`, `/v1/nfts`, `/v1/transactions/query` y `/v1/subscriptions`, comparten un mismo lenguaje de consulta. Envía los controles como parámetros de consulta a la ruta `GET` o como miembros JSON a la ruta `POST .../query` correspondiente.

| Control | Significado |
| --------------- | -------------------------------------------------------------------------------------------- |
| `filter` | Condición sobre los campos de las filas, de 32 KiB como máximo |
| `sort` | Hasta 8 campos separados por comas; un `-` inicial ordena de forma descendente |
| `select` | Hasta 64 campos que se devuelven |
| `limit` | Filas por página; el valor predeterminado es 100 y el máximo es 500, salvo que el operador los cambie |
| `cursor` | El valor `next_cursor` de la página anterior |
| `include_total` | Contar todas las filas coincidentes y devolver el recuento como `total` |
| `aggregate` | Solo `POST`: agrupar filas y calcular `count`, `sum`, `min`, `max`, `avg` o `distinct_count` |

Un filtro compara campos con `=`, `!=`, `<`, `<=`, `>`, `>=`, `in`, `not in`, `is null` o `exists()`, y combina condiciones con `and`, `or` y `not`. La respuesta siempre tiene la misma forma:

```json
{ "items": [], "next_cursor": null }
```

Continúa hasta que `next_cursor` sea `null`. Una página puede ser corta o estar vacía y aun así tener una página siguiente. Las colecciones de historial, como las transacciones, el historial de cuentas, los movimientos de activos y los eventos de contratos, devuelven primero las filas más recientes y rechazan `sort`, `include_total` y `aggregate`.

Torii no ignora nada sin avisar: un parámetro desconocido, un campo que la colección no expone o un valor mal formado devuelve `400` con un código que indica el control, como `invalid_filter` o `invalid_cursor`. Una consulta que examina demasiadas filas falla con `query_scan_limit_exceeded`; restringe el filtro. En la [especificación de las consultas de colecciones](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/collection_queries.md) se enumeran los campos de cada colección.

Estas colecciones comparten un mismo lenguaje de consulta y un mismo sobre de página. Donde existen ambos métodos, `GET` y `POST …/query` comparten la semántica de consulta, y solo `POST` acepta `aggregate`. Para los acuerdos de repo, `POST` requiere una firma de cuenta canónica, mientras que `GET` permite lecturas sin firmar:

| Colección | Lista | Consulta |
| --- | --- | --- |
|dominios |`GET /v1/domains` |`POST /v1/domains/query` |
|cuentas |`GET /v1/accounts` |`POST /v1/accounts/query` |
|definiciones de activos |`GET /v1/assets/definitions` |`POST /v1/assets/definitions/query` |
|NFTs |`GET /v1/nfts` |`POST /v1/nfts/query` |
| lotes RWA | `GET /v1/rwas` | `POST /v1/rwas/query` |
|Saldos de cuentas |`GET /v1/accounts/{account_id}/assets` |`POST /v1/accounts/{account_id}/assets/query` |
|los titulares de activos |`GET /v1/assets/{definition_id}/holders` |`POST /v1/assets/{definition_id}/holders/query` |
| movimientos de activos | `GET /v1/assets/{definition_id}/movements` | `POST /v1/assets/{definition_id}/movements/query` |
|transacciones | — |`POST /v1/transactions/query` |
|transacciones de cuentas |`GET /v1/accounts/{account_id}/transactions` |`POST /v1/accounts/{account_id}/transactions/query` |
|acuerdos de repo |`GET /v1/repo/agreements` |`POST /v1/repo/agreements/query` |
|permisos de cuentas |`GET /v1/accounts/{account_id}/permissions` |`POST /v1/accounts/{account_id}/permissions/query` |
|planes de suscripción |`GET /v1/subscriptions/plans` |`POST /v1/subscriptions/plans/query` |
|suscripciones |`GET /v1/subscriptions` |`POST /v1/subscriptions/query` |
| manifiestos UAID | `GET /v1/space-directory/uaids/{uaid}/manifests` | `POST /v1/space-directory/uaids/{uaid}/manifests/query` |
|movimientos de cuentas |`GET /v1/accounts/{account_id}/history` |`POST /v1/accounts/{account_id}/history/query` |
| actividad de contratos | `GET /v1/contracts/activity` | `POST /v1/contracts/activity/query` |
| eventos de contratos | `GET /v1/contracts/events` | `POST /v1/contracts/events/query` |
| bonos | `GET /v1/bonds` | — |
| derechos de bonos | `GET /v1/bonds/{bond_id}/entitlements` | — |

Las filas de permisos contienen `name` y `payload`, incluidas las concesiones directas y las heredadas de roles. Los planes de suscripción contienen `id`, `provider`, `billing` y `pricing`. Las suscripciones son filas planas con `id`, `owned_by`, un `status` en minúsculas, sus campos de estado, `invoice` y `plan`. Los registros de manifiesto UAID están en `items`; el UAID delimita la ruta y el cursor.

## Autenticación de cuentas, visibilidad y cursores del explorador {#account-authentication-visibility-and-explorer-cursors}

### Protocolo de solicitudes de cuenta para aplicaciones {#app-account-request-protocol}

<FlowScene name="signedRequest">

1. El cliente construye los bytes de la solicitud para una red y los firma.
2. La solicitud lleva la cuenta, la clave pública, la firma, la hora y un nonce.
3. Torii comprueba que la clave pertenece a la cuenta, que la firma es válida y que la solicitud es reciente y nueva.
4. Torii lee solo los espacios de datos que esta cuenta puede ver.
5. El cliente recibe el resultado.

</FlowScene>

Las rutas para aplicaciones aceptan una de estas opciones: ninguna cabecera de autenticación, una prueba directa de clave única o un testigo multifirma. Cada cabecera de autenticación debe aparecer una vez como máximo.

Para una prueba directa, envía juntas las cinco cabeceras:

- `X-Iroha-Account`: el valor hexadecimal canónico exacto de la dirección de cuenta, en minúsculas y con `0x`, o un alias de cuenta ASCII canónico y activo. El texto I105 no es seguro como valor de un campo HTTP; usa la forma hexadecimal canónica de esa cuenta.
- `X-Iroha-Public-Key`: los bytes canónicos de la clave pública del firmante, sin etiqueta de algoritmo, en base64 estricto con relleno. Un ID de cuenta es un compromiso criptográfico con un controlador y no contiene la clave, así que la solicitud debe presentarla.
- `X-Iroha-Signature`: la carga útil de la firma en base64 estricto con relleno.
- `X-Iroha-Timestamp-Ms`: una marca de tiempo Unix canónica en milisegundos, en decimal sin signo, dentro de la diferencia de reloj configurada.
- `X-Iroha-Nonce`: de 1 a 256 bytes ASCII imprimibles (de `0x21` a `0x7e`), único dentro de la ventana de protección contra repeticiones.

El controlador de clave única registrado firma exactamente estos bytes:

```text
iroha.app.request.network.v1\0 || <genesis-derived network_id[32]> ||
<UPPERCASE_METHOD>\n
<exact request path>\n
<canonical query>\n
<lowercase hex SHA-256 of the raw body>\n
<canonical timestamp_ms>\n
<nonce>
```

La construcción canónica de la consulta analiza la cadena de consulta sin procesar como `application/x-www-form-urlencoded` (`+` significa espacio), decodifica los porcentajes de sus pares, los ordena por `(key, value)` y vuelve a codificarlos como formulario. El protocolo admite como máximo 64 pares decodificados y 64 KiB de texto de consulta sin procesar. Calcula el hash de los bytes del cuerpo exactamente como se transmiten. No insertes un separador entre el ID de red fijo de 32 bytes y el método en mayúsculas.

Antes del análisis, el verificador V1 también limita el token del método a 32 bytes, la ruta de la solicitud con codificación porcentual a 64 KiB y una identidad de cuenta directa a 36 KiB. Los alias de cuenta tienen un límite estructural más estricto: tres segmentos de nombre más sus separadores. Superar un límite hace fallar la autenticación antes de verificar la firma o de reservar memoria según el tamaño de la entrada.

Una cuenta puede registrar una clave de firma independiente, fuera de la cadena, cuando la red ha activado la incorporación `iroha.account.signing_key.v1`. Una cuenta así autentica las solicitudes a Torii únicamente con esa clave: se rechazan las solicitudes firmadas por su controlador y los testigos multifirma. La firma cubre entonces un sobre vinculado a un propósito que envuelve la solicitud, en lugar de solo los bytes de la solicitud. Lee la clave registrada y su generación en `GET /v1/accounts/{account_id}/signing-key`, y consulta la [especificación de la clave de firma](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/account_signing_keys.md) para conocer el sobre.

Un controlador multifirma debe enviar en su lugar `X-Iroha-Witness` como Norito canónico en base64 estricto con relleno y omitir `X-Iroha-Public-Key`, `X-Iroha-Signature`, `X-Iroha-Timestamp-Ms` y `X-Iroha-Nonce`. En esta forma, `X-Iroha-Account` es opcional; si está presente, debe ser igual al `subject_account` del testigo. `CanonicalRequestWitnessV1` contiene `schema_version`, `subject_account`, `timestamp_ms`, `nonce`, un `Hash` de Iroha de los bytes de la solicitud para la red exacta hasta el resumen del cuerpo inclusive, pero sin los campos de vigencia, un máximo de 64 firmas de miembros y la política multifirma de la cuenta. Cada firma identifica a su miembro por índice, en orden creciente. Cada miembro firma la codificación Norito canónica de esa misma carga útil sin las firmas ni la política. Torii comprueba que la política coincide con el compromiso de la cuenta, y los miembros verificados deben satisfacerla. El testigo codificado tiene un límite de 1 MiB.

Si no se proporcionan cabeceras de autenticación, se selecciona el acceso anónimo. Si se proporciona una prueba parcial, mixta, duplicada, con formato incorrecto, obsoleta o repetida, la autenticación falla; nunca se recurre a la visibilidad anónima.

### Protocolo de solicitudes del operador {#operator-request-protocol}

Las rutas marcadas con autenticación de operador requieren las cuatro cabeceras, y cada una debe aparecer una sola vez:

- `x-iroha-operator-public-key`: la clave pública multihash canónica de Iroha.
- `x-iroha-operator-timestamp-ms`: la marca de tiempo Unix canónica en milisegundos, en decimal sin signo.
- `x-iroha-operator-nonce`: de 1 a 256 bytes ASCII imprimibles, único para esa clave dentro de la ventana de protección contra repeticiones.
- `x-iroha-operator-signature`: la carga útil de la firma en base64 estricto con relleno.

Los valores de las cabeceras no deben tener espacios en blanco alrededor. La clave de operador firma:

```text
iroha.operator.http-request.network.v1\0 || <genesis-derived network_id[32]> ||
<UPPERCASE_METHOD>\n
<exact request path>\n
<canonical query>\n
<lowercase hex SHA-256 of the raw body>\n
<canonical timestamp_ms>\n
<nonce>
```

Las reglas de la ruta, la consulta, el cuerpo, la marca de tiempo y el nonce son las mismas reglas canónicas que usa el protocolo de aplicaciones. Además, `[torii.operator_signatures]` debe admitir la clave: inclúyela en `allowed_public_keys` o habilita explícitamente `allow_node_key` cuando uses la clave del nodo. La saturación de la caché contra repeticiones falla de forma cerrada con `503 Service Unavailable`.

La firma exacta de la solicitud es siempre obligatoria. Cuando `[torii.operator_auth].enabled = true`, cada ruta ordinaria de operador requiere también un `x-iroha-operator-session` válido; cuando `require_mtls = true`, requiere además `x-forwarded-client-cert` de un punto de entrada de confianza. Ninguno de los dos factores sustituye la firma de la solicitud.

La inscripción y el inicio de sesión de WebAuthn usan estos cuatro endpoints JSON:

| Método y endpoint | Propósito |
| --------------------------------------------- | ---------------------------------------- |
| `POST /v1/operator/auth/registration/options` | Iniciar el registro de credenciales WebAuthn |
| `POST /v1/operator/auth/registration/verify` | Verificar y guardar la credencial |
| `POST /v1/operator/auth/login/options` | Iniciar la autenticación WebAuthn |
| `POST /v1/operator/auth/login/verify` | Verificar la aserción y emitir una sesión |

Configura `torii.operator_auth.tokens` con valores iniciales específicos. Antes de que exista ninguna credencial, envía uno como `x-iroha-operator-token` para empezar el primer registro. Ese token nunca autoriza una ruta de operador ordinaria, y los valores `x-api-token` del punto de escucha nunca se reutilizan en este flujo. Cuando ya existe una credencial, inscribir otra requiere una sesión autenticada. La verificación del inicio de sesión devuelve el token de sesión que se debe enviar junto a cada nueva firma de solicitud de operador para la red exacta. Las credenciales se conservan en `<torii.data_dir>/operator_auth/operator_webauthn.json`. Un operador las lista con `GET /v1/operator/auth/credentials` y elimina una con `DELETE /v1/operator/auth/credentials/{credential_id}`.

Las rutas ISO 20022 aplican dos comprobaciones independientes. La solicitud debe superar primero esta lista de permitidos de operadores y su protocolo de firma; después, el gestor de ISO exige que la misma clave tenga el rol exacto de participante o de auditoría que se describe más abajo.

### Visibilidad del libro mayor y cursores del explorador {#ledger-visibility-and-explorer-cursors}

Las lecturas del libro mayor orientadas a aplicaciones utilizan el límite opcional de cuentas de aplicación descrito anteriormente. Una solicitud sin firmar solo recibe los espacios de datos configurados como públicos. Una solicitud con firma válida añade los espacios de datos vinculados al UAID actual del solicitante, cada espacio de datos restringido nombrado mediante un permiso exacto `CanReadRestrictedDataspace { dataspace }`, o todas las rutas si la cuenta tiene `CanReadAllLedgerData`.

Usa la ruta que corresponda a la autoridad de quien llama:

| Método y endpoint | Autenticación y visibilidad |
| ---------------------------------------- | -------------------------------------------------------------------------------------- |
| `POST /v1/transactions/query` | Firma de cuenta opcional; aplica la visibilidad de quien llama |
| `POST /v1/pipeline/transactions/details` | Cuerpo de consulta firmado; lee una transacción completa |
| `GET /v1/triggers/completed` | Firma de solicitud de operador; lee las finalizaciones de disparadores a partir de los resultados de ejecución confirmados |

El mismo objeto de visibilidad filtra las lecturas de cuentas, dominios, definiciones de activo, activos, NFT, RWA, titulares y Explorer. Un objeto que no existe y un objeto que queda fuera de las rutas visibles para quien llama son indistinguibles a propósito. El historial confirmado de transacciones e instrucciones se muestra solo cuando son visibles todos los tramos de ruta registrados para la transacción. Por eso, una transacción con varios espacios de datos se oculta aunque solo un tramo participante quede fuera del ámbito de quien llama; un contexto de enrutamiento ausente, obsoleto o con formato incorrecto solo es visible para un lector global.

Torii aplica este ámbito antes de los filtros del usuario, la paginación, los recuentos o las proyecciones en las rutas SSE, WebSocket, de eventos de contrato y de reenvío. Los flujos de larga duración vuelven a evaluar la misma autorización cuando cambian los permisos del libro mayor y terminan con un fallo de autorización genérico después de que se revoque el acceso.

Las colecciones del explorador aceptan los controles `filter`, `select`, `limit` y `cursor` de las [consultas de colecciones](#collection-queries) y rechazan `sort`, `include_total` y `aggregate`. Las colecciones basadas en el estado mundial (cuentas, dominios, definiciones de activo, activos, NFT y RWA) usan cursores de conjunto de claves opacos y canónicos en base64url. El límite de página predeterminado es 25, el máximo es 100 y una página examina como máximo 512 claves candidatas. Cada cursor está vinculado a su colección, sus filtros, la última clave canónica y el resumen del conjunto de rutas visibles para quien llama, así que no se puede reutilizar en otra consulta ni después de que cambie la visibilidad de quien llama.

Las fuentes son `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` e `instructions/latest`. Lee una con `GET /v1/explorer/{collection}` o `POST /v1/explorer/{collection}/query`. Una página de `blocks` puede contener hasta 1000 filas. Los filtros de pertenencia admiten una única igualdad de cadena en la conjunción exterior: `domain` y `with_asset` para cuentas, `domain` para NFTs y RWAs, `asset_id` para transacciones y `account` o `asset_id` para instrucciones.

Los cursores de historial de bloques, transacciones, últimas transacciones, instrucciones y últimas instrucciones fijan además la altura y el hash de bloque de la instantánea confirmada. Cada respuesta contiene `items` y `next_cursor`. Un cursor de otra ruta u otro conjunto de filtros, un resumen de visibilidad que ha cambiado o una instantánea que el nodo ya no puede validar fallan de forma cerrada. El recorrido del historial permanece dentro del permiso de admisión de consultas de Torii mientras se ejecuta el proceso de trabajo bloqueante.

Los flujos SSE de Explorer emiten resúmenes filtrados y recalculan la visibilidad a medida que cambian los permisos del libro mayor: perder un acceso que se tenía en la admisión cierra el flujo, y revocar una concesión de espacio de datos adquirida posteriormente restringe la salida siguiente. Los flujos de eventos como `GET /v1/events/sse` terminan en cuanto el lector pierde cualquier alcance de espacio de datos que el flujo haya observado. La ruta nativa `GET /v1/blocks/stream` es distinta: emite bloques firmados completos, exige `CanReadAllLedgerData` durante la negociación y se cierra si ese permiso se revoca posteriormente. No utilice el flujo nativo para un explorador limitado a espacios de datos.

El flujo de diagnóstico del consenso en vivo `GET /v1/sumeragi/status/sse` tampoco es una fuente anónima de un espacio de datos. Requiere el conjunto completo de cuatro cabeceras de firma de operador en cada intento de conexión. Los clientes generan una firma nueva para la URI exacta del flujo y no siguen redirecciones ni repiten un intento firmado mediante un reintento automático de transporte.

## Puente ISO 20022 {#iso-20022-bridge}

Torii monta el puente ISO 20022 bajo `/v1/iso20022/*` en todas las compilaciones; solo atiende envíos cuando `torii.iso_bridge.enabled` está activado. El puente está intencionalmente limitado: no es una pasarela de compensación ISO 20022 de propósito general, sino un subconjunto compatible para convertir mensajes de pago seleccionados en liquidaciones atómicas firmadas en Iroha y para rastrear su estado en el libro mayor.

Configura un `torii.iso_bridge.store_dir` local y duradero antes de admitir cualquier envío. El campo de configuración es opcional solo para que un nodo pueda iniciarse con fines de solo lectura o de diagnóstico: todo envío ISO autenticado requiere el directorio, y devuelve `503 Service Unavailable`, que admite reintentos, cuando no hay persistencia o cuando falla la escritura de una marca de eliminación contra repeticiones o de un registro detallado.

### Endpoints ISO 20022 de Torii {#torii-iso-20022-endpoints}

| Método y endpoint | Propósito |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `POST /v1/iso20022/pacs008` | Enviar una transferencia de crédito de cliente entre instituciones financieras (FI-to-FI) y construir la liquidación atómica correspondiente |
| `POST /v1/iso20022/pacs009` | Enviar una transferencia de crédito entre instituciones financieras (FI-to-FI) para PvP o para la financiación en efectivo relacionada con valores |
| `POST /v1/iso20022/pacs002` | Enviar un informe de estado del pago que corresponde a la contraparte; la liquidación necesita evidencia de una transacción confirmada |
| `POST /v1/iso20022/pacs004` | Enviar una devolución de pago que corresponde a la contraparte |
| `POST /v1/iso20022/camt056` | Enviar una solicitud de cancelación de pago que corresponde al originador |
| `POST /v1/iso20022/sese023` | Enviar una instrucción de liquidación de valores |
| `POST /v1/iso20022/sese024` | Enviar un mensaje de estado de la liquidación de valores que corresponde a la contraparte |
| `POST /v1/iso20022/sese025` | Enviar una confirmación de la liquidación de valores que corresponde a la contraparte |
| `POST /v1/iso20022/colr012` | Enviar un mensaje de sustitución de colateral |
| `GET /v1/iso20022/messages/{msg_id}` | Leer el registro canónico del puente para un mensaje |
| `GET /v1/iso20022/audit/messages` | Leer el manifiesto de auditoría de mensajes, que permite detectar manipulaciones |
| `GET /v1/iso20022/messages/{msg_id}/pacs002` | Generar el estado actual del pago como XML `pacs.002` |
| `GET /v1/iso20022/messages/{msg_id}/pacs004` | Generar la devolución de pago actual como XML `pacs.004` |
| `GET /v1/iso20022/messages/{msg_id}/camt029` | Generar la resolución actual de la cancelación como XML `camt.029` |
| `GET /v1/iso20022/messages/{msg_id}/sese024` | Generar el estado actual de la liquidación como XML `sese.024` |
| `GET /v1/iso20022/messages/{msg_id}/sese025` | Generar la confirmación actual de la liquidación como XML `sese.025` |

Los envíos de `pacs.008` deben proporcionar el ID del mensaje, un UETR, el importe de la liquidación interbancaria, la moneda, la fecha de liquidación, los IBAN del deudor y del acreedor y los BIC del deudor y del acreedor. Cuando hay datos de referencia configurados, el puente también comprueba las correspondencias de BIC, IBAN y moneda ISO 4217 antes de que la transacción generada entre en el flujo de procesamiento.

Los envíos de `pacs.009` deben proporcionar el ID del mensaje de negocio, el ID de la definición del mensaje, la hora de creación, un UETR, el importe de la liquidación interbancaria, la moneda, la fecha de liquidación, los BIC de los agentes instructor e instruido y los IBAN del deudor y del acreedor. Si el mensaje incluye `Purp`, el puente acepta únicamente la financiación destinada a valores: `Purp=SECU`.

Ambos endpoints aceptan solo sobres XML ISO. Cada mensaje debe llevar también un elemento `NexusSettlement`, en el espacio de nombres `urn:iroha:iso20022:nexus:v1`, dentro de `SplmtryData/Envlp`. Ese elemento declara la intención de liquidación del remitente, y todos los campos son obligatorios:

| Campo | Significado |
| ------------------- | ------------------------------------------------------------------ |
| `NetworkId` | La red que debe ejecutar la liquidación |
| `ExpiresAtHeight` | La altura de bloque confirmada después de la cual la liquidación no debe ejecutarse |
| `SourceAccountId` | La cuenta que corresponde al IBAN del deudor |
| `TargetAccountId` | La cuenta que corresponde al IBAN del acreedor |
| `AssetDefinitionId` | El activo que corresponde a la moneda |

Los valores deben ser iguales a las cuentas y al activo que el operador de la puerta de enlace configuró para el mensaje; el puente rechaza una discrepancia en lugar de elegir uno de los lados. Cada moneda configurada tiene también un importe máximo. Después, el puente envía una sola instrucción `SettleAtomic`, de modo que la liquidación se completa en su totalidad o no cambia nada.

La respuesta es `202 Accepted` con `message_id`, `transaction_hash`, `status`, `pacs002_code` y el contexto resuelto de libro mayor, cuenta y activo. La aceptación no es la liquidación: consulta periódicamente el registro del mensaje o su documento `pacs.002` hasta que se confirme la transacción.

### Autorización de los participantes y propiedad del ciclo de vida {#participant-authorization-and-lifecycle-ownership}

Todo puente habilitado tiene un catálogo de participantes. Cada entrada de participante tiene un ID de participante único, una o varias claves públicas de operador, uno o varios identificadores financieros, un conjunto de perfiles permitidos y el rol `originator`, el rol `counterparty` o ambos. Las claves de operador y los identificadores financieros no pueden pertenecer a más de un participante. Configura `audit_admin_keys` por separado; una clave de administrador de auditoría no puede ser también una clave de participante que permita hacer cambios.

Todas las rutas ISO requieren una firma de operador nueva. En un envío inicial de `pacs.008`, `pacs.009`, `sese.023` o `colr.012`, el operador autenticado debe pertenecer al participante que identifica la identidad financiera `From` de la cabecera de aplicación. La identidad `To` debe corresponder a un participante configurado con el rol `counterparty`, y el perfil seleccionado debe estar permitido para ambas partes. La admisión duradera registra el originador, la contraparte, el participante y la clave de operador que admitieron el envío, y el perfil y la política de firma incorporada originales.

La autorización del ciclo de vida se deriva de ese registro inmutable y no de valores que elija quien llama:

| Mensaje del ciclo de vida | Participante requerido |
| ---------------------------------------------- | -------------------------------------------------- |
| `pacs.002`, `pacs.004`, `sese.024`, `sese.025` | Contraparte original con el rol `counterparty` |
| `camt.056` | Originador original con el rol `originator` |

El perfil y la política de firma originales quedan fijados durante todo el ciclo de vida, así que quien llama no puede seleccionar un perfil más débil para una actualización. Un código `pacs.002` que representa la liquidación (`ACSC`, `ACCP`, `SETT` o `SETTLED`) cambia el registro original a liquidado solo cuando Torii tiene evidencia confirmada de que la transacción se completó correctamente. Hasta entonces, la solicitud devuelve `503` con el código `iso_settlement_outcome_pending`.

Cualquiera de las dos partes originales puede leer el registro de su mensaje y los documentos generados en la bandeja de salida. El endpoint de auditoría devuelve solo los registros en los que el participante autenticado es el originador o la contraparte. Un administrador de auditoría configurado por separado recibe una vista de auditoría global de solo lectura y no puede enviar ni modificar mensajes. No se revelan los participantes desconocidos ni los identificadores de mensajes ajenos.

### Identidad duradera contra repeticiones y documentos firmados de la bandeja de salida {#durable-replay-identity-and-signed-outbox-documents}

Las marcas de eliminación contra repeticiones son el límite estricto de admisión. Torii aborta el inicio si una marca es ilegible, demasiado grande, tiene un formato o un nombre incorrectos, entra en conflicto con otra o es explícitamente incompatible. También lo aborta si un registro detallado tiene una versión de esquema explícitamente incompatible, si su participante, perfil o política de firma no está en la configuración actual, o si su marca de eliminación vigente falta o no coincide.

Los demás daños en los registros detallados se tratan de otra forma: los archivos ilegibles o demasiado grandes, el JSON no válido, los registros no válidos del esquema actual, los nombres de archivo no canónicos y las identidades de repetición en conflicto se anotan en el registro de actividad o se omiten. Un índice de auditoría de la versión actual que sea ilegible o no válido se regenera a partir de los registros conservados; solo una versión explícitamente incompatible del índice de auditoría aborta el inicio. Supervisa los registros del inicio y concilia el manifiesto de auditoría regenerado en lugar de suponer que cualquier archivo dañado de registro detallado impide que el nodo preste servicio.

Cada registro detallado que se conserva mantiene la procedencia inmutable del participante. Una marca de eliminación duradera e independiente conserva el ID del mensaje, el hash de la carga útil, el ID del mensaje de negocio y el UETR durante todo el TTL de deduplicación, incluso después de que se eliminen los datos del registro detallado.

Torii guarda la admisión contra repeticiones antes de firmar o procesar un mensaje del ciclo de vida. Nunca expulsa una identidad de repetición que no haya vencido. Si la capacidad configurada está ocupada por completo por registros protegidos o identidades de repetición no vencidas, los envíos reciben `503 Service Unavailable`, que admite reintentos, sin modificar el estado del ciclo de vida ni el contable.

Todo documento `pacs.002`, `pacs.004`, `camt.029`, `sese.024` o `sese.025` generado se devuelve como `application/xml` con estas cabeceras de respuesta:

| Cabecera | Significado |
| ------------------------------ | ----------------------------------------------------- |
| `X-Iroha-Iso-Signature-Domain` | Siempre `iroha.iso20022.outbound.v2` |
| `X-Iroha-Iso-Signer` | Clave pública canónica del firmante configurado del puente |
| `X-Iroha-Iso-Signature` | Firma en Base64 sobre los bytes XML con separación de dominios |

Verifica la firma sobre la secuencia de bytes UTF-8 `iroha.iso20022.outbound.v2`, un byte cero y el cuerpo exacto de la respuesta. No cambies el formato del XML ni lo normalices antes de la verificación.

### Compatibilidad adicional de análisis y asignación {#additional-parser-and-mapping-support}

La utilidad ISO de la IVM también valida y materializa las siguientes familias de mensajes para validar sobres, asignar liquidaciones o conciliar datos en sistemas posteriores. No tienen rutas propias en Torii.

| Familia de mensajes | Compatibilidad actual |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `head.001` | Validación de la cabecera de aplicación de negocio en los sobres ISO, incluidos `BizMsgIdr`, `MsgDefIdr`, la hora de creación y los campos BIC opcionales del remitente y del destinatario |
| `pacs.007`, `pacs.028`, `pacs.029` | Análisis de reversiones de pago, solicitudes de estado y resoluciones o estados de investigaciones |
| `pain.001`, `pain.002` | Validación del inicio de pagos de clientes y de los informes de estado de pago |
| `camt.052`, `camt.053`, `camt.054` | Validación de informes, extractos y notificaciones de cuenta |

## Sesiones de Kaigi {#kaigi-sessions}

Kaigi registra en Iroha la creación de la reunión, los cambios de participantes, los manifiestos de los nodos de retransmisión, el uso y el estado final. Las aplicaciones se encargan de los medios y del transporte de señalización. Las acciones privadas prueban el conocimiento de una apertura con respecto al contexto autenticado exacto del libro mayor; los firmantes, las cuentas originales de los participantes, la duración y el gas facturado siguen siendo visibles en el libro mayor.

El ciclo de vida consta de `CreateKaigi`, `JoinKaigi`, `LeaveKaigi`, `RecordKaigiUsage` y `EndKaigi`. En el modo `ZkRosterV1`, crear, unirse, salir y finalizar requieren cada uno un compromiso, un anulador, la raíz actual de la lista de miembros y una prueba de autorización, todos completos. El uso privado requiere su propia prueba de uso. La firma del anfitrión por sí sola no puede sustituir la autorización del anfitrión para crear o finalizar.

Torii expone las siguientes lecturas para aplicaciones:

| Ruta | Autenticación | Propósito |
| ----------------------------------- | --------------------------------------- | ------------------------------------------ |
| `/v1/kaigi/calls/{call_id}` | ninguna | registro actual de la llamada |
| `/v1/kaigi/calls/{call_id}/participation` |solicitud de cuenta de red exacta canónica|la situación propia del llamante firmado|
| `/v1/kaigi/calls/{call_id}/signals` | solicitud de cuenta canónica para la red exacta | metadatos de señalización confirmados y paginados |
| `/v1/kaigi/calls/{call_id}/events` | solicitud de cuenta canónica para la red exacta | flujo del ciclo de vida de la llamada |
| `/v1/kaigi/relays` | solicitud de un operador de la lista de permitidos | resumen de los nodos de retransmisión |
| `/v1/kaigi/relays/{relay_id}` | solicitud de un operador de la lista de permitidos | detalle del registro y la salud de un nodo de retransmisión |
| `/v1/kaigi/relays/health` | solicitud de un operador de la lista de permitidos | salud agregada de los nodos de retransmisión |
| `/v1/kaigi/relays/events` | solicitud de cuenta canónica para la red exacta | flujo de eventos de registro y salud de los nodos de retransmisión |

La vista para aplicaciones es una proyección, no el libro mayor autoritativo y completo de participación. Al preparar una prueba, obtén las identidades originales y las secuencias de participación del estado conservado y autenticado.

Las rutas de llamada `participation` y `events` no figuran en `/openapi.json`.

Las rutas de retransmisión también dependen de la configuración de la API de aplicaciones y de la telemetría del despliegue. Los eventos de dominio de Kaigi incluyen `KaigiRosterSummary`, `KaigiRelayManifestUpdated`, `KaigiRelayHealthUpdated` y `KaigiUsageSummary`. Que una ruta sea accesible no basta para acreditar la cualificación de las pruebas, los medios, el transporte de retransmisión ni el despliegue.

### Comprobación rápida con la CLI {#cli-smoke-test}

El comando de inicio rápido crea una llamada transparente e imprime su identificador y las indicaciones de conexión. La cuenta configurada debe tener autoridad sobre el dominio elegido, que debe existir y estar completamente cualificado. Todo comando que envía una transacción necesita un pagador de comisiones explícito: `--fee-payer authority` cobra a la cuenta que la envía.

```bash
iroha --fee-payer authority app kaigi quickstart \
  --domain streaming.universal --summary-out kaigi-summary.json
```

Usa cuentas registradas distintas para el anfitrión y el participante en el ciclo de vida transparente explícito. Ejecuta las acciones del anfitrión con la configuración del cliente del anfitrión y las del participante con la configuración del participante.

```bash
iroha --config host.toml --fee-payer authority app kaigi create \
  --domain streaming.universal \
  --call-name daily \
  --host <host-i105-account-id> \
  --privacy-mode transparent \
  --room-policy authenticated

iroha --config host.toml --fee-payer authority app kaigi invite \
  --domain streaming.universal --call-name daily --participant <participant-i105-account-id>

iroha --config participant.toml --fee-payer authority app kaigi join \
  --domain streaming.universal --call-name daily --participant <participant-i105-account-id>

iroha --config participant.toml --fee-payer authority app kaigi leave \
  --domain streaming.universal --call-name daily --participant <participant-i105-account-id>

iroha --config host.toml --fee-payer authority app kaigi record-usage \
  --domain streaming.universal --call-name daily --duration-ms 120000 --billed-gas 1500

iroha --config host.toml --fee-payer authority app kaigi end \
  --domain streaming.universal --call-name daily
```

Una sala autenticada, que es la opción predeterminada, necesita una invitación del anfitrión por cada incorporación. Elige `--room-policy public` para permitir que se una cualquier cuenta.

Para las llamadas privadas, la opción más sencilla es `--secret-file`: la CLI guarda el secreto de quien llama en ese archivo, accesible solo para su propietario, y genera localmente la prueba de cada acción. Para usar en su lugar un probador externo, usa `create --privacy-mode zk-roster-v1` con `--commitment-hex`, `--nullifier-hex`, `--roster-root-hex` y `--proof-hex`; cada acción privada posterior del ciclo de vida necesita también sus artefactos de prueba completos. Los argumentos escalares son valores Pasta canónicos de 32 bytes en little-endian, no hashes marcados del libro mayor. El nodo debe tener activas las claves aprobadas por la gobernanza que seleccionan `zk.kaigi_authorization_vk` y `zk.kaigi_usage_vk`. Los fallos de prueba o de política rechazan la acción privada solicitada.

Consulta [Autorización de Kaigi en JavaScript](/es/guide/tutorials/kaigi.md) para conocer el generador de pruebas actual, el flujo de trabajo con el estado conservado y los límites de la cualificación.

## Estado y métricas {#status-and-metrics}

Los endpoints de estado y de métricas son lo primero que conviene conectar a los paneles:

- `/status` expone campos de nivel superior sobre nodos, bloques, cola y consenso
- `/metrics` expone contadores, medidores (gauges) e histogramas de Prometheus

`/status` responde `503` con el código `status_state_busy` cuando el nodo está ocupado con una actualización del libro mayor. Vuelve a intentarlo pasado un momento; `/status/blocks` y `/health` son comprobaciones más ligeras.

El enrutamiento de SORA Nexus es obligatorio. La salida de estado incluye los espacios de datos y carriles configurados; sus catálogos y el estado de enrutamiento confirmado determinan la topología indicada.

## JSON frente a Norito {#json-vs-norito}

Los puntos de acceso que ofrecen ambas representaciones, como `/status` y `/v1/sumeragi/status`, responden en JSON cuando la solicitud no tiene encabezado `Accept` o solo incluye los rangos `*/*` o `application/*` con una calidad distinta de cero. Solicite Norito explícitamente:

```http
Accept: application/x-norito
```

Un punto de acceso que produce una sola representación rechaza con `406` un valor de `Accept` que la excluya. Cuando un punto de acceso acepte Norito tipado directamente, use `application/x-norito` como tipo de contenido de la solicitud. Consulte [Norito](/es/reference/norito.md#torii-and-norito-rpc) para conocer los detalles del transporte.

## Perfiles de telemetría {#telemetry-profiles}

La visibilidad de los puntos de acceso depende del ajuste `telemetry_profile` de nivel raíz del nodo. La configuración actual ofrece cinco niveles de perfil:

| Perfil | `/status` | `/metrics` | Rutas para desarrolladores |
| ----------- | --------- | ---------- | ---------------- |
| `disabled` | no | no | no |
| `operator` | sí | no | no |
| `extended` | sí | sí | no |
| `developer` | sí | no | sí |
| `full` | sí | sí | sí |

El perfil predeterminado es `operator`. Las rutas para desarrolladores son `/v1/sumeragi/params`, `/v1/sumeragi/bls-keys` y `/v1/debug/axt/cache`. El flujo de consenso `/v1/sumeragi/status/sse` necesita `extended`, `developer` o `full`. Las demás rutas de consenso y de telemetría funcionan en todos los perfiles excepto `disabled`.

## Atajos de la CLI {#cli-shortcuts}

La CLI `iroha` ya integra muchos de estos endpoints:

```bash
export IROHA_OPERATOR_KEY_FILE=/run/secrets/iroha/operator.key

iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi lanes
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence count
```

`ops sumeragi params` solo funciona en un nodo con el [perfil de telemetría](#telemetry-profiles) `developer` o `full`.

## Referencias del repositorio original {#upstream-references}

- [README: descripción general de la API y la observabilidad](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/README.md)
- [Implementación del puente ISO 20022](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/iso20022_bridge.rs)
- [Rendimiento y métricas](/es/guide/advanced/metrics.md)
