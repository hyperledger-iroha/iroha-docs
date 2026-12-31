---
translation_locale: es
translation_source: /guide/best-practices/security-and-access.md
translation_source_hash: 55c0fa5e0e1213f2cbace48dcceca0500f51c916f3bede331d587585ec485b06
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Seguridad y acceso {#security-and-access}

Las prácticas de seguridad en Iroha deberían basarse en una autoridad limitada, una custodia controlada de las claves, una exposición explícita a la red y cambios auditables.

## Custodia de claves {#key-custody}

- Genera las claves de producción con entropía apta para producción y guarda las claves privadas fuera de los repositorios, los sistemas de seguimiento de incidencias, los prompts, los registros de chat y la salida de CI.
- Usa material de claves distinto para clientes, nodos, firma del génesis, validadores, patrocinadores de comisiones y cuentas técnicas.
- Rota las claves según un proceso escrito y ensaya la recuperación antes de que haya un incidente real.
- Usa almacenamiento respaldado por hardware o por el sistema operativo para las claves de firma de alto valor cuando el riesgo del despliegue lo justifique.

Consulta [Generar claves criptográficas](/es/guide/security/generating-cryptographic-keys.md) y [Almacenamiento de claves criptográficas](/es/guide/security/storing-cryptographic-keys.md).

## Permisos {#permissions}

- Concede el token de permiso o el rol más limitado que cubra el flujo de trabajo.
- Da preferencia a cuentas técnicas dedicadas para servicios, disparadores, agentes y automatización. Evita ejecutar automatizaciones de larga duración con la cuenta personal de un operador.
- Decide en el génesis quién tiene `CanManagePeers`, `CanManageRoles` y `CanUpgradeExecutor`. El ejecutor predeterminado no permite que nadie los conceda más adelante.
- Revise los permisos para la gestión de pares de red, la mutación de metadatos, la emisión, la quema, el registro de desencadenantes, los cambios de ejecutor y la gobernanza de SORA Nexus antes del lanzamiento en producción.
- Revoca los permisos temporales después de la ventana de mantenimiento o de la migración que los requería.

Consulta [Permisos](/es/blockchain/permissions.md) y [Tokens de permiso](/es/reference/permissions.md).

## Exposición de la red {#network-exposure}

- Restringe las rutas entre pares, de Torii, de telemetría y de operador según el entorno. El acceso público de lectura no implica acceso público de escritura ni de operador.
- Usa VPN, firewalls, proxies inversos, terminación de TLS y limitación de solicitudes cuando resulten adecuados para el despliegue.
- No incluyas credenciales de autenticación básica, tokens de proxy ni cabeceras reenviadas en la configuración guardada en el repositorio.
- Comprueba que los clientes no autorizados no puedan llegar a las rutas restringidas.

Consulta [Redes privadas virtuales](/es/guide/security/vpn.md) y [Endpoints de Torii](/es/reference/torii-endpoints.md).

## Supervisión del fraude y el abuso {#fraud-and-abuse-monitoring}

- Supervisa los eventos del libro mayor y las señales operativas para detectar movimientos inesperados de activos, concesiones de permisos, cambios en los disparadores, cambios en los nodos y transacciones rechazadas de forma repetida.
- Conserva las evidencias con hashes de transacción, alturas de bloque, registros de eventos, archivos de registro e instantáneas de estado.
- Dirige las alertas a los responsables de seguridad, operaciones y negocio de los activos o flujos de trabajo afectados.

Consulta [Supervisión del fraude](/es/guide/security/fraud-monitoring.md).

## Límites para agentes y automatización {#agent-and-automation-guardrails}

- Empieza la automatización con permisos de solo lectura y añade autoridad de escritura solo después de revisar el flujo de trabajo.
- Exige la aprobación explícita de una persona para los cambios de estado en redes activas, salvo que la automatización sea un servicio de producción desplegado de forma deliberada.
- No expongas claves privadas en los prompts de los agentes. Usa código local que cargue los secretos desde variables de entorno, llaveros del sistema, firmantes de hardware o archivos de configuración ignorados por el control de versiones.
- Registra las decisiones de la automatización de forma que permitan las auditorías sin filtrar material secreto.
