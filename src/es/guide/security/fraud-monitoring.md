---
translation_locale: es
translation_source: /guide/security/fraud-monitoring.md
translation_source_hash: a60dc24e2586e0b4fa379c52c25ed0f0ec2cb9a830a1c64a529f0b69284a1c7b
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Supervisión del fraude {#fraud-monitoring}

La supervisión del fraude en un despliegue de Iroha es un control operativo basado en los eventos del libro mayor, las consultas, los permisos y el contexto de la aplicación. Iroha registra lo que se envió, se aceptó, se rechazó y se confirmó. Tu sistema de supervisión decide qué patrones son sospechosos para tu proceso de negocio y dirige esos casos a revisores o a controles de respuesta automatizados.

Trata la supervisión del fraude como un servicio independiente y no como lógica integrada en un validador. El servicio debería suscribirse a la actividad del libro mayor, enriquecerla con contexto de riesgo externo a la cadena, guardar evidencias de forma persistente y enviar transacciones de respuesta solo mediante cuentas que tengan permisos explícitos.

El libro mayor tiene un control integrado: la gobernanza puede exigir que cada transacción lleve una evaluación de riesgo de un motor de puntuación aprobado. Está desactivado de forma predeterminada. Consulta [Exigir una evaluación de riesgo](#require-a-risk-assessment).

## Modelo de supervisión {#monitoring-model}

Un flujo de supervisión útil tiene cuatro etapas:

1. **Recopilar** señales del libro mayor y de los operadores a partir de los flujos de eventos, las consultas y las métricas de Torii.
2. **Enriquecer** los eventos con contexto externo a la cadena, como el estado del cliente, las listas de contrapartes, los identificadores de sesión de la aplicación, los límites esperados y los ID de caso.
3. **Detectar** comportamientos sospechosos con reglas deterministas, colas de revisión o puntuación de riesgo.
4. **Responder** alertando a los operadores, pausando flujos de trabajo de la aplicación, revocando permisos innecesarios o enviando transacciones compensatorias cuando tu proceso de gobernanza lo permita.

Mantén las decisiones de política fuera del consenso, salvo que todos los validadores deban reproducir la misma decisión. La validación del entorno de ejecución debería hacer cumplir los permisos y la validez de las transacciones. La supervisión del fraude debería explicar el riesgo, preservar evidencias y ayudar a los operadores a actuar con rapidez.

## Qué señales recopilar {#signals-to-collect}

Empieza con suscripciones específicas y añade flujos más amplios solo para investigar:

| Señal | Origen | Uso |
| --- | --- | --- |
| Estado de las transacciones | Eventos de procesamiento | Detectar rechazos repetidos, intentos de autorización fallidos y patrones de envío inusuales |
| Ciclo de vida y metadatos de las cuentas | Eventos de datos y consultas de cuentas | Detectar cuentas nuevas, cambios de alias, actualizaciones de identidad y modificaciones inesperadas de metadatos |
| Saldos y transferencias de activos | Eventos de datos de activos y consultas de activos | Detectar movimientos de alto valor, dispersión rápida de fondos, vaciado de saldos y contrapartes inusuales |
| Roles y permisos | Consultas de roles y permisos, eventos de datos de roles | Detectar escaladas de privilegios, concesiones de emergencia y accesos de alto riesgo obsoletos |
| Cambios en disparadores y contratos | Eventos de disparadores, contratos y ejecutor | Detectar automatizaciones nuevas, cambios en las rutas de ejecución y actualizaciones sospechosas |
| Cambios de configuración y de nodos | Eventos de configuración y de nodos | Detectar cambios de gobernanza que afecten a la validación, la red o la visibilidad de los operadores |
| Salud operativa | `/metrics` y rutas de estado de Sumeragi | Distinguir el comportamiento sospechoso de los usuarios de la sobrecarga de los nodos, la presión de las colas o los fallos de red |

Usa [filtros de eventos](/es/blockchain/filters.md) para no procesar todo el flujo de eventos cuando una regla solo necesita cuentas, activos, roles o cambios de configuración. Para la conciliación periódica, combina el flujo con [consultas](/es/blockchain/queries.md) paginadas, de modo que el monitor pueda recuperarse después de una interrupción.

Los flujos de eventos son solo en vivo. No tienen cursor de reproducción, por lo que un monitor que se desconecta pierde los eventos intermedios. Registra la altura del último bloque que procesaste. Tras reconectarte, lee los bloques que faltan del flujo de bloques en `/v1/blocks/stream` o concilia los datos con consultas. El flujo de bloques necesita el permiso `CanReadAllLedgerData`. Además, un monitor solo ve los eventos de un espacio de datos restringido si su cuenta tiene acceso de lectura a ese espacio de datos.

## Reglas de detección {#detection-rules}

Entre las familias de reglas habituales están:

| Familia de reglas | Condición de ejemplo | Respuesta habitual |
| --- | --- | --- |
| Velocidad | Una cuenta transfiere más del importe o del número de operaciones esperados en un intervalo corto | Alertar a los revisores y pausar en la aplicación los retiros de esa cuenta |
| Dispersión | Los fondos pasan de una cuenta a muchas cuentas vistas por primera vez | Exigir aprobación manual antes de permitir más transferencias |
| Vaciado de saldo | Una gran parte del saldo de una cuenta sale poco después de un cambio de clave, de alias o de metadatos | Escalar el caso como posible apropiación de la cuenta |
| Escalada de privilegios | Se concede un permiso o rol de alto riesgo fuera de una ventana de cambios | Alertar a los operadores y revisar la transacción de concesión |
| Ráfaga de rechazos | Un firmante o un cliente produce transacciones rechazadas de forma repetida | Comprobar si hay abuso de credenciales, errores de integración o sondeos |
| Cambio de automatización | Un disparador, un contrato o un objeto relacionado con el ejecutor cambia de forma inesperada | Pausar los flujos de trabajo dependientes hasta que se revise el cambio |
| Cambio sensible para la gobernanza | Se producen cambios de nodos, de configuración o del estado del entorno de ejecución sin un tíquet aprobado | Compararlos con el registro de gobernanza y el proceso de incidentes |

Las reglas deberían indicar de forma explícita la evidencia que exigen, el intervalo de tiempo que evalúan, la acción que realizan y la persona o el sistema que puede cerrar el caso. Los umbrales que dependen del riesgo del cliente, del tipo de activo o de la jurisdicción deben estar en la configuración de tu servicio de supervisión, no en scripts improvisados.

## Exigir una evaluación de riesgo {#require-a-risk-assessment}

La gobernanza puede activar una comprobación de admisión con el parámetro personalizado `fraud_admission_policy_v1`. A partir del bloque siguiente, todos los nodos aplican la misma regla a todas las transacciones:

| Campo | Significado |
| ------------------------------ | ------------------------------------------------------------------- |
| `version` | Siempre `1` |
| `enabled` | Activa la comprobación. De forma predeterminada está desactivada |
| `required_minimum_band` | Banda más baja que se acepta. Si no está presente, no se comprueba nada |
| `missing_assessment_permitted` | Indica si se sigue aceptando una transacción sin evaluación |
| `attesters` | Hasta 256 motores de puntuación, cada uno con un `engine_id` y una clave pública |

El cliente obtiene una evaluación del servicio de puntuación antes de firmar e incluye el resultado en los metadatos de la transacción:

| Clave de metadatos | Valor |
| ---------------------------- | ---------------------------------------------------------------- |
| `fraud_assessment_band` | `low`, `medium`, `high` o `critical` |
| `fraud_assessment_tenant` | Nombre del proveedor de pagos que solicitó la puntuación |
| `fraud_assessment_score_bps` | La puntuación, hasta 10 000. Debe corresponder a la banda |
| `fraud_assessment_envelope` | La `FraudAssessment` firmada, codificada con Norito, en base64 |
| `fraud_assessment_digest` | Hash de la evaluación sin su firma, en hexadecimal |

El nodo deduce la banda esperada a partir de la puntuación con una de estas dos escalas:

| Puntuación | `low` | `medium` | `high` | `critical` |
| ------------- | ----------- | ----------- | ----------- | ------------ |
| 1000 o menos | 0-249 | 250-549 | 550-749 | 750-1000 |
| Más de 1000 | 1001-2499 | 2500-5499 | 5500-7499 | 7500-10 000 |

Usa una sola escala en tu motor de puntuación. En una escala de 0 a 10 000, evita las puntuaciones de 1000 o menos, porque el nodo las interpreta en la escala menor: una puntuación de 900 es `critical`.

El sobre y el resumen criptográfico son obligatorios cuando la política incluye atestadores. En ese caso, el nodo comprueba la firma del motor, que la puntuación firmada sea igual a la de los metadatos y el resumen.

Ten en cuenta los límites antes de confiar en esta comprobación:

- Rechaza una banda **por debajo** de la mínima. Si `required_minimum_band` es `low`, pasa cualquier evaluación válida, incluida `critical`. La comprobación demuestra que un motor puntuó algo. No bloquea los pagos de riesgo.
- El nodo no lee el campo `decision` del motor ni compara la evaluación con la transacción. Una evaluación firmada puede adjuntarse a otra transacción. Tu servicio debe rechazar la reutilización.
- Sin atestadores, la puntuación es solo una afirmación del remitente.
- Los metadatos son públicos. Usa un seudónimo para el proveedor y no incluyas nunca datos de clientes.
- Las operaciones integradas de pago y de liquidación privada no envían metadatos, por lo que una política que exige una evaluación las rechaza.

`[fraud_monitoring]` en la configuración del nodo solo contiene los valores `service_endpoints`, `connect_timeout_ms` (500) y `request_timeout_ms` (1500) del servicio de puntuación. Estos ajustes no pueden aceptar ni rechazar una transacción.

Con la telemetría habilitada, `/metrics` informa de la comprobación:

| Métrica | Qué cuenta |
| ------------------------------------ | -------------------------------------------------------------- |
| `fraud_psp_assessments_total` | Evaluaciones, por proveedor y banda |
| `fraud_psp_missing_assessment_total` | Transacciones sin evaluación, con la causa `missing` o `permitted` |
| `fraud_psp_invalid_metadata_total` | Metadatos con formato incorrecto, por campo |
| `fraud_psp_attestation_total` | Resultados de la firma y del resumen, por motor |
| `fraud_psp_score_bps` | Distribución de las puntuaciones |

## Registros de riesgo de las cuentas {#account-risk-records}

El libro mayor también puede almacenar una política de multiplicador de comisiones y un valor de riesgo para cada cuenta. Esta parte se llama Hijiri. Para actualizarla se necesita el permiso `CanSetHijiriParameters`.

Estos registros no tienen ningún efecto en los pagos. Ningún cálculo de comisiones los lee, y no bloquean transacciones ni afectan a los validadores. No los uses como control contra el fraude.

## Controles de respuesta {#response-controls}

Diseña las acciones de respuesta antes de habilitar las alertas. Un caso de fraude de gravedad alta debería tener un camino documentado desde la detección hasta la contención:

- notifica a los responsables de seguridad, operaciones y negocio del dominio o la definición de activo afectados
- conserva la altura del bloque, el hash del bloque, el hash de la transacción, la autoridad, la carga útil y la instantánea de la consulta que usó la regla de detección
- pausa las acciones de la aplicación que están fuera del libro mayor, como los flujos de compra, retiro, firma, puente o liquidación
- revoca los roles o permisos que ya no estén justificados según el plan de respuesta a incidentes
- envía transacciones posteriores al libro mayor solo cuando lo permitan la política de gobernanza activa y el modelo de permisos
- rota las claves cuando la evidencia apunte a que un firmante está comprometido

Evita dar al servicio de supervisión un acceso de escritura amplio. Usa una cuenta técnica específica con el conjunto mínimo de permisos que exijan las acciones de respuesta que tiene autorizadas. La aprobación humana debería seguir formando parte de cualquier flujo de trabajo que pueda mover activos, cambiar permisos o alterar la configuración de los validadores.

## Evidencia y retención {#evidence-and-retention}

Guarda las evidencias de supervisión en un sistema de solo anexado, independiente del directorio de datos del validador. Cada alerta debería incluir:

- nombre y filtro del flujo de eventos
- altura y hash del bloque
- hash de la transacción y autoridad
- ID de la cuenta, el dominio, el activo, el rol, el disparador o la configuración afectados
- carga útil original del evento o un hash canónico de ella
- instantáneas de las consultas usadas para enriquecer la alerta
- nombre de la regla, versión, umbral, puntuación y decisión del revisor

No guardes notas de investigación sensibles como metadatos públicos del libro mayor, salvo que la política de gobernanza de datos de la red lo permita explícitamente. Si necesitas vincular un caso externo a la cadena con el estado en la cadena, es preferible un identificador de caso, una atestación firmada o un compromiso basado en un hash que no revele detalles privados.

## Lista de verificación de implementación {#implementation-checklist}

- Habilita el perfil de telemetría necesario para `/metrics` y las rutas de operador.
- Suscríbete a los flujos de eventos de Torii con filtros específicos para los objetos que supervisas.
- Guarda de forma persistente la altura del último bloque procesado y rellena los huecos tras una reconexión.
- Concilia los flujos con consultas paginadas de forma periódica.
- Mantén los umbrales de riesgo y las listas de permitidos en una configuración con control de versiones.
- Prueba las reglas de alerta con bloques históricos antes de habilitar acciones automatizadas.
- Usa cuentas técnicas específicas para las acciones de respuesta.
- Revisa las concesiones de roles y permisos de forma periódica.
- Incluye las alertas de supervisión del fraude en el proceso de respuesta a incidentes.

## Páginas relacionadas {#related-pages}

- [Eventos](/es/blockchain/events.md)
- [Recibir eventos en tiempo real](/es/cookbook/stream-events.md)
- [Filtros](/es/blockchain/filters.md)
- [Consultas](/es/blockchain/queries.md)
- [Permisos](/es/blockchain/permissions.md)
- [Rendimiento y métricas](/es/guide/advanced/metrics.md)
- [Endpoints de Torii](/es/reference/torii-endpoints.md)
- [Seguridad operativa](/es/guide/security/operational-security.md)
