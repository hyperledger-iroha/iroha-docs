---
translation_locale: es
translation_source: /guide/best-practices/index.md
translation_source_hash: c463a3ca8fdef5c852746a7fdcfd6a1f7be5f95f88a5cf443c989ec0a458cd7d
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Buenas prácticas {#best-practices}

Esta sección reúne recomendaciones orientadas a producción para aplicaciones y redes de Iroha. Está organizada según la decisión que tienes que tomar, no según la función que la implementa.

Úsala como lista de comprobación antes de un ensayo en una red de pruebas compartida, un lanzamiento a producción o una versión importante del cliente.

## Categorías {#categories}

| Categoría | Enfoque |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| [Desarrollo de aplicaciones](./application-development.md) | Configuración del cliente, envío de transacciones, reintentos, eventos, consultas y desarrollo asistido por agentes |
| [Modelado de datos](./data-modeling.md) | Dominios, cuentas, activos, NFT, metadatos, datos fuera de la cadena y convenciones de nombres |
| [Despliegue de la red](./network-deployment.md) | Génesis, topología, claves de nodo, exposición de Torii, ajustes del consenso y separación de entornos |
| [Operaciones](./operations.md) | Observabilidad, guías operativas, copias de seguridad, gestión de cambios, comprobaciones de capacidad y gestión de incidentes |
| [Seguridad y acceso](./security-and-access.md) | Manejo de secretos, permisos, cuentas técnicas, acceso a la red y pistas de auditoría |
| [Preparación para el lanzamiento](./release-readiness.md) | Red local, Taira, Minamoto, comprobaciones de compatibilidad, protecciones en redes activas y planificación de la reversión |

## Reglas transversales {#cross-cutting-rules}

- Mantén separadas las configuraciones de desarrollo local, red de pruebas compartida y producción.
- Trata el génesis, la topología de los nodos, la política del ejecutor y el material de claves como artefactos de despliegue controlados.
- Modela de forma deliberada el estado duradero del libro mayor. No uses los metadatos como un cajón de sastre para datos grandes, privados o que cambien con mucha frecuencia.
- Envía las transacciones mediante flujos de trabajo idempotentes que puedan gestionar rechazos, vencimientos, reintentos y estados que llegan con retraso.
- Da preferencia a permisos limitados, cuentas técnicas dedicadas y guías operativas explícitas frente a un acceso amplio de administrador.
- Demuestra primero el comportamiento en una red local desechable y después ensáyalo en Taira o en otra red de pruebas compartida antes de cualquier operación en la red principal.

## Referencias relacionadas {#related-references}

- [Configuración y gestión](/es/guide/configure/overview.md)
- [Seguridad](/es/guide/security/)
- [Rendimiento y métricas](/es/guide/advanced/metrics.md)
- [Matriz de compatibilidad](/es/reference/compatibility-matrix.md)
- [Endpoints de Torii](/es/reference/torii-endpoints.md)
- [Tokens de permiso](/es/reference/permissions.md)
