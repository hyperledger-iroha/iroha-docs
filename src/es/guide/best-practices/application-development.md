---
translation_locale: es
translation_source: /guide/best-practices/application-development.md
translation_source_hash: 20b7e66009dd74a3457bf74d5adc293126779db1ce9751636b9ae0479e4a4e97
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+reviewed-source-title-amendment
---

# Desarrollo de aplicaciones {#application-development}

Las aplicaciones de Iroha deberían hacer explícito el comportamiento de las transacciones, mantener acotado el estado de firma y usar consultas y eventos de forma que sean fáciles de observar en producción.

## Configuración del cliente {#client-setup}

- Guarda la configuración del cliente fuera del código fuente de la aplicación. Carga el ID de la cadena, el ID de red, la URL de Torii, la cuenta firmante y los ajustes de transacción desde la configuración específica de cada entorno.
- Mantén archivos `client.toml` distintos para la red local, Taira, Minamoto y las redes privadas. Un firmante copiado de la red de pruebas nunca debe convertirse en un firmante de la red principal.
- Define con criterio la vida útil de las transacciones y los tiempos de espera del estado. Una vida útil muy corta puede vencer por las variaciones normales de la red, mientras que una muy larga puede hacer más difícil razonar sobre los envíos duplicados.
- Usa `nonce = true` solo cuando las transacciones repetidas deban tener hashes distintos. En operaciones de negocio idempotentes, guarda y reutiliza un ID de solicitud de la aplicación para que los reintentos se puedan rastrear.

Consulta [Configuración del cliente](/es/guide/configure/client-configuration.md) para ver los campos TOML actuales.

## Transacciones {#transactions}

- Construye las transacciones a partir de instrucciones tipadas del SDK siempre que sea posible, en lugar de JSON sin procesar o cargas útiles montadas con cadenas de texto.
- Elige quién paga la comisión de cada transacción: la autoridad o un patrocinador.
- Comprueba previamente las escrituras importantes con consultas de solo lectura: existencia de la cuenta, saldos de activos, estado de los permisos, disponibilidad del activo de comisión y estado del objeto de destino.
- Registra el hash de la transacción, la cuenta autoridad, el resumen de las instrucciones y el cambio de estado esperado antes de enviar.
- Trata de forma distinta los resultados `Rejected`, `Expired` y de tiempo de espera agotado. Un tiempo de espera agotado significa que el cliente no observó un estado definitivo; no demuestra que la red haya ignorado la transacción.
- Después de una escritura correcta, verifica el estado resultante con una consulta o un punto de control de eventos que corresponda a la operación de negocio.

Para conocer el funcionamiento de las transacciones, consulta [Transacciones](/es/blockchain/transactions.md).

## Consultas y eventos {#queries-and-events}

- Usa consultas para el estado actual y flujos de eventos para las notificaciones de cambios. Evita sustituir la gestión de eventos por consultas amplias repetidas.
- Pagina las consultas iterables amplias, como los listados de cuentas, activos y bloques.
- Da preferencia a filtros específicos para las suscripciones y los disparadores. Los filtros amplios son útiles para el diagnóstico, pero pueden añadir ejecución innecesaria y procesamiento en el cliente.
- Mantén las comprobaciones rápidas de solo lectura separadas de las pruebas con transacciones firmadas, para que sea más fácil diagnosticar la disponibilidad de los endpoints.

Consulta [Consultas](/es/blockchain/queries.md), [Eventos](/es/blockchain/events.md) y [Filtros](/es/blockchain/filters.md).

## Desarrollo asistido por agentes {#agent-assisted-development}

- Deja que los agentes examinen la documentación, el código del SDK y el estado de la red en modo de solo lectura antes de pedirles que escriban código de transacciones.
- Haz que las pruebas en redes activas sean de activación explícita mediante una variable de entorno como `TAIRA_LIVE=1`.
- No pegues en los prompts claves privadas, material de recuperación de cuentas, tokens de API ni cabeceras de autenticación reenviadas.
- Exige un plan de transacción antes de que un agente envíe una transacción real a la red de pruebas. El plan debe indicar la red, la autoridad, las instrucciones, el activo de comisión, las lecturas de comprobación previa, el resultado esperado y el comportamiento de los reintentos.

Para el flujo de trabajo de Taira MCP, consulte [Desarrollar sobre SORA Nexus: Taira y Minamoto](/es/get-started/sora-nexus-dataspaces.md#taira-mcp-for-agents).

## Uso correcto del SDK {#sdk-hygiene}

- Fija juntas las versiones del SDK y de los binarios con la [Matriz de compatibilidad](/es/reference/compatibility-matrix.md).
- Mantén el código de cliente generado, los fragmentos de código y los ejemplos sincronizados con la revisión fijada del espacio de trabajo original.
- Añade pruebas unitarias para el código que construye transacciones y pruebas de integración para los caminos mínimos de lectura y escritura de los que depende tu aplicación.
