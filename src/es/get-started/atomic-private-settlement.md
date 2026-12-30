---
translation_locale: es
translation_source: /get-started/atomic-private-settlement.md
translation_source_hash: 5cb2e2eaea0d52498fb4c5cfc0059d61c2e90dbe43fcf2f5617e8cdb7764b548
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Ejecutar liquidaciones privadas atómicas entre espacios de datos {#run-atomic-private-cross-dataspace-settlement}

`AtomicPrivateSettlementV1` coordina una etapa de liquidación confidencial en cada uno de entre 2 y 255 espacios de datos de SORA Nexus y finaliza todas las etapas en una sola transacción del estado global. Un paquete rechazado, caducado o abortado no aplica ninguna etapa. El protocolo transparente Native AMX DvP/PvP sigue una ruta independiente.

En esta página se explica qué mantiene privado el protocolo, cómo configurar la política de la cadena y los límites de nodo que necesita, y qué camino sigue un paquete desde la prueba hasta el recibo.

::: warning No apto para producción
El protocolo está compilado en todos los nodos y no tiene ningún interruptor en el nodo. No hace nada hasta que la gobernanza activa un pool de liquidación en cada espacio de datos. No ha superado una revisión criptográfica independiente y no está cualificado para producción. No lo uses para valor real de CBDC.
:::

## Qué oculta el protocolo {#what-the-protocol-hides}

Cada tramo usa una prueba fija de notas privadas con dos entradas y tres salidas. Los validadores del comité verifican la prueba y una transición de estado opaca; no reciben en claro las partes, el activo, el importe, el memo ni el resultado comercial. Un auditor local autorizado descifra la cápsula de auditoría con relleno, comprueba ese contenido y firma una aprobación separada por propósito. La política predeterminada acepta una aprobación del conjunto de auditores aprobado por la gobernanza.

La transacción portadora pública y el recibo revelan de forma deliberada:

- los identificadores de la red y del paquete
- rutas de los espacios de datos participantes y número de participantes
- los tiempos y las alturas de vencimiento
- identificadores de pool opacos y estables, raíces, anuladores, compromisos criptográficos y espacios fijos de texto cifrado
- las autoridades del comité y los certificados exactos de 3 de 4 de disponibilidad, Prepare y Commit
- resúmenes criptográficos de las políticas de auditoría de cada pool, con sus épocas de clave y alturas de activación
- patrocinador, comisión de red pública, un compromiso criptográfico con las condiciones de reembolso y estado terminal

Se garantiza la confidencialidad del contenido, no el anonimato del flujo de tráfico. Los tiempos, el número de participantes, la identidad del espacio de datos y la actividad del fondo estable siguen siendo públicos. Si un espacio de datos aloja una sola CBDC, la ruta también puede permitir deducir el activo, aunque no se publique su identificador literal.

Quién puede leer qué:

| Lector | Qué ve |
| ---------------------------------------- | ------------------------------------------------------------------------------ |
| Cualquiera que pueda leer el libro mayor | La lista pública anterior |
| Los cuatro validadores del comité de un tramo | La prueba, la cápsula cifrada, el cambio de estado opaco y las aprobaciones de auditoría de ese tramo |
| Un auditor designado en la política del tramo | Las partes, el activo, los importes y el memo de ese tramo, ya descifrados, pero no los de otros tramos |
| La billetera que construye el paquete | Todo lo que necesita para probar cada tramo que controla |

### Financiar desde cuentas ordinarias es público {#funding-from-ordinary-accounts-is-public}

Un paquete puede tomar su principal de saldos de cuentas normales en lugar de notas privadas. Cada pagador firma un bloqueo en garantía, y las transacciones de registro y finalización incluyen el plan de pagos completo. En este modo el pago en sí es público: el pagador, el destinatario, el activo, el importe y la hora de cada transferencia quedan en el libro mayor. El registro los publica aunque el paquete se aborte después. Solo siguen siendo confidenciales la correspondencia entre activos, espacios de datos y pools, y los valores de comisión, reembolso y cambio dentro de los pools.

Hay dos límites más que se aplican a todos los paquetes:

- El patrocinador puede abortar en cualquier momento antes de la finalización, incluso cuando ya existen los certificados Commit. No aceptes un patrocinador que pueda estar en connivencia con una contraparte.
- Un pool de liquidación no tiene salida hacia un saldo de cuenta normal. El suministro del pool se fija cuando la gobernanza lo activa.

## Requisitos de despliegue {#deployment-requirements}

Antes de liquidar un paquete, los operadores necesitan todo lo siguiente:

1. exactamente cuatro validadores por cada espacio de datos participante, con claves de consenso BLS distintas y pruebas de posesión
2. un registro de carril confirmado para cada ruta participante, resuelto a la altura que indica el paquete
3. un pool de liquidación confidencial, sujeto a la gobernanza, en cada espacio de datos, activado con `ActivatePrivateSettlementPoolV1`
4. la implementación de pruebas de notas privadas que usa el pool, permitida por la política de privacidad confirmada
5. al menos una `PrivateSettlementAuditPolicyV1` local aprobada por la gobernanza, que incluya claves distintas del auditor para la firma y para el cifrado híbrido, una época de clave, alturas de validez, una clase de relleno de cápsula y un umbral de aprobación
6. suficiente almacenamiento auxiliar privado para el período de retención que fija la gobernanza
7. una cuenta patrocinadora neutral que envíe las transacciones de registro y finalización y pague sus comisiones de red

Un auditor también puede operar un validador, pero debe usar claves separadas para el consenso, para la firma de auditoría y para el cifrado de auditoría. Conserva las claves de descifrado retiradas durante el período de retención regulatorio, o bien somete a la gobernanza y prueba el nuevo cifrado de las claves de las cápsulas antes de retirarlas.

La autoridad de cuatro validadores está anclada en el estado; no la aporta el cliente. En el `authority_context_height` del manifiesto, cada validador obtiene del estado de consenso la lista ordenada exacta del carril o espacio de datos y la encarnación activa del carril, exige que la altura obtenida coincida y verifica las cuatro claves BLS y sus pruebas de posesión. La carga, Prepare y la admisión del recibo final utilizan esa misma autoridad histórica.

Para activar un pool o rotar su política se necesita el permiso `CanEnactGovernance`. Ninguna de las dos operaciones puede ejecutarse en el bloque génesis, porque la ruta se resuelve en el bloque anterior.

## Definir la política de la cadena {#set-the-chain-policy}

Los límites de admisión forman parte del estado de la cadena, no de la configuración del nodo. Se guardan en el parámetro personalizado `private_settlement_policy_v1`. Si el parámetro no existe, todos los nodos usan estos límites V1 integrados:

| Límite | Valor integrado | Significado |
| -------------------------- | -------------- | ----------------------------------------------------- |
| `max_participants` | 255 | Máximo de tramos en un paquete |
| `max_expiry_blocks` | 7200 | Intervalo más largo entre la altura de contexto del paquete y su vencimiento |
| `audit_timeout_blocks` | 1200 | Bloques permitidos para la aprobación de auditoría |
| `prepare_timeout_blocks` | 1200 | Bloques permitidos para Prepare |
| `commit_timeout_blocks` | 1200 | Bloques permitidos para Commit |
| `capsule_padding_classes` | `0b1111` | Tamaños de cápsula permitidos: 4, 16, 64 y 256 KiB |
| `max_proof_bytes` | 8 MiB | Prueba más grande |
| `max_capsule_bytes` | 1 MiB | Cápsula de auditoría completa y codificada más grande |
| `max_carrier_bytes` | 4 MiB | Transacción completa firmada por el patrocinador más grande |
| `sidecar_retention_blocks` | 1 000 000 | Bloques durante los que los validadores conservan el material cifrado |
| `min_auditor_approvals` | 1 | Umbral de aprobación más bajo que puede usar una política de auditoría |

La gobernanza cambia un límite con `SetParameter`. Los límites actuales siguen vigentes hasta la altura programada, que debe ser posterior al último vencimiento que permiten los límites actuales. Un paquete ya registrado puede finalizar o abortarse con los límites con los que empezó.

`max_capsule_bytes` limita la codificación Norito canónica de toda la `PrivateSettlementAuditCapsuleV1`: AAD, nonce, texto cifrado, delimitación de vectores, identidades de los auditores y cada fila de DEK cifrada. No es un límite que afecte solo al texto cifrado. `max_carrier_bytes` limita la transacción canónica completa firmada por el patrocinador, no solo el paquete certificado. Los límites ordinarios de transacción de la red siguen aplicándose como cota superior independiente.

Cada política de auditoría fija una clase de relleno. La billetera rellena todas las cápsulas de esa política hasta el mismo tamaño, de modo que el tamaño no depende del importe ni del memo. Si los datos de auditoría de un tramo no caben en la clase, el tramo se rechaza antes de que la billetera reserve ninguna nota privada.

## Definir la capacidad del nodo {#set-node-capacity}

`[nexus.atomic_private_settlement]` contiene solo límites locales de almacenamiento y de solicitudes. No cambian lo que acepta la cadena:

```toml
[nexus.atomic_private_settlement]
sidecar_max_records = 256
sidecar_max_total_bytes = 3221225472
sidecar_max_unbound_records_per_sponsor = 32
sidecar_max_unbound_bytes_per_sponsor = 402653184
max_inflight_requests = 32
max_inflight_requests_per_account = 8
```

Estos son los valores predeterminados, no una recomendación de rendimiento. Los dos valores por patrocinador limitan los registros que un mismo patrocinador puede retener antes de que exista un certificado Prepare. `max_inflight_requests` se aplica por separado a las solicitudes de patrocinadores, a las de validadores y auditores, y a las lecturas públicas de estado. Un nodo que alcanza su límite responde `503 private_settlement_overloaded`, o `429 private_settlement_account_busy` si se trata de una sola cuenta ocupada, con `Retry-After: 1`. Ninguna de las dos respuestas dice nada sobre el resultado de un paquete.

## Flujo de trabajo de liquidación {#settlement-workflow}

<FlowScene name="privateSettlement">

1. La billetera envía la prueba y los detalles cifrados de cada tramo a los cuatro validadores de ese tramo.
2. Un auditor descifra los detalles del tramo, los comprueba y los aprueba.
3. Cada comité certifica Prepare. El patrocinador registra el paquete y la cadena global lo bloquea.
4. Cada comité ve los bloqueos en el libro mayor y certifica Commit.
5. Una única transacción global aplica todos los tramos, o ninguno.

</FlowScene>

El cliente construye localmente las pruebas y las cápsulas cifradas. Los testigos secretos deben permanecer en la billetera nativa o en el proceso de trabajo nativo; no los serialices en registros de la aplicación, objetos de Python, solicitudes HTTP ni registros de coordinación duraderos.

Los datos autenticados de la cápsula y de la DEK cifrada para cada auditor incluyen el resumen criptográfico del comité exacto anclado en el estado y `authority_context_height`, además de la red, la ruta y la encarnación, el paquete, el tramo, la política, la época de clave y el compromiso con el texto en claro. Una clave cifrada no se puede trasladar a otra lista de miembros ni a otro contexto de autoridad histórica.

Después, para cada tramo canónico, el coordinador sigue esta secuencia:

1. Envía el material cifrado provisional a los cuatro validadores, combina sus partes en un certificado de disponibilidad exacto de 3 de 4 y sube el tramo certificado.
2. Haz que un auditor autorizado obtenga y descifre su cápsula, vuelva a calcular las vinculaciones públicas, aplique la política local y envíe una aprobación.
3. Solicita los votos Prepare a los cuatro validadores. Cada validador verifica el delta de forma independiente y lo deja preparado en almacenamiento duradero antes de votar. Guarda de forma persistente el certificado Prepare canónico de 3 de 4 en cada validador que respondió y dejó preparado el delta.
4. Cuando todos los tramos tengan un certificado Prepare, construye la barrera Prepare completa e inmutable. El patrocinador la envía al libro mayor global con `RegisterAtomicPrivateSettlementPrepareV1`. Esta transacción bloquea todos los anuladores, salidas y destinatarios del paquete hasta que se finalice, se aborte o venza. Espera hasta que se aplique.
5. Solicita certificados Commit canónicos de 3 de 4 y guárdalos de forma persistente. Un validador vota solo después de que su propio estado del libro mayor contenga los bloqueos registrados.
6. Pide al patrocinador que firme y envíe una transacción que contenga exactamente una instrucción `FinalizeAtomicPrivateSettlementV1` con el paquete certificado completo. En esa transacción se aplican todos los tramos o no se aplica ninguno. Antes de la finalización, el patrocinador puede enviar `AbortAtomicPrivateSettlementV1` en su lugar.
7. Consulta el estado público y el recibo del paquete hasta alcanzar la finalidad global. Considera provisional el estado auxiliar local hasta que concuerde con ese registro terminal global e inmutable.

El registro y la finalización son dos transacciones ordinarias, así que el patrocinador paga la comisión de red de cada una. Un tramo designado puede reembolsar al patrocinador de forma privada, y solo si el paquete se liquida.

Si el coordinador se reinicia, vuelve a leer de los miembros del comité los certificados Prepare y Commit duraderos. Nunca reconstruye un certificado a partir de una caché local sin autenticar.

El cliente de Rust expone este flujo mediante métodos como `certify_and_upload_private_settlement_legs_v1`, `prepare_private_settlement_bundle_v1`, `register_private_settlement_prepare_and_wait_v1`, `commit_private_settlement_bundle_v1` y `submit_private_settlement_bundle_v1`. Para una coordinación que resista los reinicios se usan `recover_or_prepare_private_settlement_bundle_v1` y `recover_or_commit_private_settlement_bundle_v1`. Las llamadas del comité y de los auditores requieren credenciales de rol explícitas; no reutilizan el firmante de la cuenta ordinaria.

`AccountClient::private_settlement` ejecuta la misma secuencia con tramos ya preparados y mantiene un diario duradero, de modo que un proceso reiniciado continúa con el mismo paquete. El crate [`iroha_private_settlement`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_private_settlement/README.md) añade por delante la generación nativa de pruebas, el almacenamiento cifrado de notas y la recuperación. Su `OneCallPrivateSettlementOperation` devuelve una liquidación solo después de verificar el bloque de finalización contra el génesis fijado.

## Rotar una política de auditoría de forma segura {#rotate-an-auditor-policy-safely}

Usa la instrucción `RotatePrivateSettlementPoolPolicyV1`, autorizada por la gobernanza de privacidad. Debe indicar el resumen criptográfico exacto de la gobernanza actual, mantener la misma ruta, el mismo pool y el mismo compromiso de vinculación del activo, avanzar en uno la revisión de gobernanza, usar una época de clave estrictamente más reciente y resúmenes de política y de gobernanza diferentes, y activarse en el bloque que contiene la rotación. La rotación se rechaza mientras algún paquete registrado siga usando el pool. Se conservan la frontera, las raíces, los anuladores, las salidas, los conjuntos contra repeticiones y los recibos finalizados del pool. No incluyas un recibo que afecte a esa misma ruta y pool a la altura de activación de la rotación; la instrucción rechaza ese límite.

La proyección del conjunto público conserva toda la línea de revisiones de políticas reemplazadas. Por lo tanto, un registro de resultado de protocolo finalizado antes de la rotación sigue siendo válido después del reinicio, y una reproducción exacta de ese registro de resultado de protocolo se rechaza sin modificar el estado. La línea de descendencia no autoriza trabajo incompleto: cualquier paquete de política antigua que cruce el límite de activación falla cerrado antes de que los cambios en el estado global ocurran. Mantenga todas las claves de descifrado antiguas necesarias para abrir cápsulas almacenadas, o complete un reempaquetado de cápsula gobernado y probado antes de destruirlo.

## Familia de rutas de Torii {#torii-route-family}

Estas rutas usan objetos Norito canónicos de solicitud y respuesta. Las respuestas autenticadas y restringidas usan un comportamiento de caché privada `no-store`.

| Operación | Método y ruta | Quién puede usarla |
| ------------------ | -------------------------------------------------------------------------- | --------------------------- |
| Leer el contexto del pool | `POST /v1/nexus/private-settlements/context/{height}` | firma canónica de cuenta |
| Subir tramo | `POST /v1/nexus/private-settlements/legs` | firma canónica de cuenta |
| Parte de disponibilidad | `POST /v1/nexus/private-settlements/legs/availability-shares` | firma canónica de cuenta |
| Voto Prepare | `POST /v1/nexus/private-settlements/phases/prepare-votes` | firma canónica de cuenta |
| Voto Commit | `POST /v1/nexus/private-settlements/phases/commit-votes` | firma canónica de cuenta |
| Guardar el QC de una fase | `POST /v1/nexus/private-settlements/phases/certificates` | firma canónica de cuenta |
| Recuperar los QC de las fases | `GET /v1/nexus/private-settlements/legs/{payload_digest}/phase-certificates` | patrocinador del manifiesto |
| Estado del tramo | `GET /v1/nexus/private-settlements/legs/{payload_digest}/status` | firma canónica de cuenta |
| Prueba para el comité | `GET /v1/nexus/private-settlements/legs/{payload_digest}/committee-proof` | validador de la lista de miembros exacta |
| Prueba conservada | `POST /v1/nexus/private-settlements/legs/{payload_digest}/retained-proof` | validador exacto de la lista |
| Cápsula de auditoría | `POST /v1/nexus/private-settlements/legs/{payload_digest}/audit-capsule` | auditor aprobado por la gobernanza |
| Cápsula conservada | `POST /v1/nexus/private-settlements/legs/{payload_digest}/retained-capsule` | auditor aprobado por la gobernanza |
| Aprobación del auditor | `POST /v1/nexus/private-settlements/legs/{payload_digest}/audit-approvals` | auditor aprobado por la gobernanza |
| Enviar transacción | `POST /v1/nexus/private-settlements/bundles` | patrocinador del manifiesto |
| Estado del paquete | `GET /v1/nexus/private-settlements/bundles/{bundle_id}` | público |
| Recibo o aborto | `GET /v1/nexus/private-settlements/bundles/{bundle_id}/receipt` | público |

Las API públicas de estado y de recibos exponen solo los campos públicos documentados. En particular, el estado ordinario de un tramo no revela el número de aprobaciones ni el umbral de auditores fijado por la gobernanza. Las lecturas restringidas agrupan a propósito el material inexistente, no autorizado o con la retención vencida en la misma clase de respuesta «no disponible». La ruta de envío acepta exactamente una instrucción directa de registro, finalización o aborto firmada por el patrocinador. Su respuesta `202` contiene únicamente el ID del paquete, la altura de admisión observada y el hash de la transacción portadora; no afirma que un aborto en cola ya sea definitivo. Los SDK exigen que ambos identificadores sean literales JSON `Hash` de Norito, canónicos y con suma de comprobación, y que la altura sea un entero exacto sin signo de 64 bits; los campos ausentes, adicionales, de tipo incorrecto, no canónicos, con suma de comprobación no válida, negativos, con cero negativo, fraccionarios o desbordados fallan de forma cerrada. Usa el estado o el recibo del paquete para conocer el estado terminal autoritativo. La ruta de recibos responde `Pending` con el estado 200 cuando este nodo no tiene ningún registro terminal; eso no demuestra que el paquete exista. El código de estado también es exacto: esta ruta de admisión de la transacción portadora exige `202`, mientras que todas las demás respuestas correctas de la liquidación privada V1 exigen `200`. Los clientes rechazan otros códigos correctos `2xx` como una desviación del contrato, sin reproducir en sus errores el cuerpo de la respuesta inesperada. Solo exponen un código de rechazo del servidor cuando coincide con `[A-Za-z0-9_.:-]{1,128}` y descartan las causas de análisis o validación de la respuesta, para evitar que el contenido del cuerpo o los nombres de campos JSON elegidos por un atacante reaparezcan en registros que incluyen las causas.

## Fallos y recuperación {#failure-and-recovery}

La falta de aprobaciones de auditor o las aprobaciones obsoletas, menos de tres votos de validadores, las raíces o épocas incorrectas, los anuladores duplicados, las pruebas o cápsulas sustituidas, un orden de tramos no canónico, los paquetes vencidos y las condiciones de reembolso que no coinciden provocan un fallo antes de cualquier cambio global. Los certificados Commit nunca modifican el estado privado.

Los validadores sincronizan con fs los registros auxiliares, los deltas en etapas y los certificados de fase antes de reconocerlos. Al reiniciarse, reconstruyen las reservas a partir de los registros duraderos canónicos, luego reconcilian los registros inmutables de resultados del protocolo global, los marcadores de aborto o la expiración. El reconciliador supervisado también ejecuta la poda de retención terminal en la altura autorizada observada de manera sincronizada incluso cuando no hay un candidato terminal para conciliar, y falla cerrándose ante un error de poda. Solo un registro terminal global autorizado libera los bloqueos en espera. Una reproducción exacta de un registro de resultado de protocolo finalizado se rechaza sin modificar el estado; una reproducción conflictiva falla de manera determinista.

La identidad de la reserva incluye la ruta completa. Los anuladores usan `(route, pool_id, nullifier)` y las salidas usan `(route, pool_id, commitment)`. Dos valores opacos iguales en rutas distintas son independientes; una colisión en la misma ruta exacta sigue bloqueada después de un reinicio. Un paquete no reserva la cabeza del pool. Un tramo se prueba contra una raíz conservada de 1024 épocas de antigüedad como máximo, y los validadores añaden sus salidas al árbol actual cuando el paquete finaliza, de modo que entretanto pueden liquidarse otros paquetes en el mismo pool.

Las alertas operativas deberían usar solo campos opacos de paquete, ruta, fase, resumen criptográfico, altura y clase de motivo. Nunca pongas cápsulas descifradas, identificadores de cuentas o activos, importes, memos, datos de claves de visualización, testigos de pruebas ni cargas útiles del analizador en registros, eventos, etiquetas de métricas o tramos de trazas.

## Liquidar a un precio {#settle-at-a-price}

Una liquidación con precio intercambia dos monedas a un tipo de cambio del libro de órdenes de un proveedor de liquidez. Cada moneda permanece en su propio espacio de datos. El enunciado público indica el pool, la dirección y cuántos intervalos de precio cruzó la operación. Omite ambos importes y las reservas del proveedor.

Se trata de un conjunto independiente de instrucciones y rutas bajo `/v1/nexus/private-swaps/`. Está inactivo hasta que la gobernanza activa la adición al entorno de ejecución `iroha.private_swap.v1`, o hasta que el génesis firmado de la red la selecciona. No está cualificado para producción.

## Cualificación antes de usar valor real {#qualification-before-real-value}

Las pruebas del repositorio no lo convierten en un sistema de liquidación de CBDC cualificado para producción. Para la compilación y la configuración exactas que piensas desplegar, reúne al menos:

- casos adversarios de pruebas, cápsulas, políticas, rotación de claves, reembolsos y repeticiones
- comités reales de cuatro validadores para cada número de participantes que pienses usar, con reinicios de validadores y del coordinador, pérdida de mensajes y particiones
- un análisis de fugas de información en Torii, el tráfico entre nodos, los bloques, el almacenamiento, las instantáneas, los eventos, los registros y la telemetría
- la latencia y el uso de recursos medidos en el hardware previsto
- una revisión independiente de la relación de prueba, de los vínculos de la cápsula de auditoría y del reembolso, y de la máquina de estados entre espacios de datos

La [especificación del protocolo](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/private_settlement.md) y el [modelo de amenazas](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/private_settlement_threat_model.md) exponen los supuestos y los requisitos de publicación pendientes.
