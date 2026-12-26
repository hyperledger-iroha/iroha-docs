---
translation_locale: es
translation_source: /guide/best-practices/operations.md
translation_source_hash: 402b533e2c30c3c61f84e919b46c58996ece04d54a6c93b961af43be23fa485a
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Operaciones {#operations}

La preparación operativa significa que la red se puede observar, modificar, respaldar con copias de seguridad y recuperar sin depender de un acceso improvisado a los hosts de los validadores.

## Observabilidad {#observability}

- Elige el perfil de telemetría de forma deliberada. El predeterminado, `operator`, sirve `/status` y las rutas de estado de Sumeragi para las solicitudes firmadas con una clave de operador. Usa `extended` cuando se necesite `/metrics`, y `full` durante las ejecuciones de prueba que también necesiten las rutas de desarrollador.
- Muestra en un panel el rendimiento aceptado, el rendimiento rechazado, la latencia de confirmación, la profundidad de la cola, la saturación de la cola, los cambios de vista, los mensajes de consenso descartados y la presión sobre el almacenamiento.
- Guarda las instantáneas de estado, las muestras de métricas, los registros y la configuración del despliegue en el mismo conjunto de artefactos del incidente o de la prueba de rendimiento.
- Genera alertas ante un crecimiento sostenido de la cola, picos de rechazo inesperados, una altura de bloque estancada, cambios de vista continuos y cambios en el estado de los nodos.

Consulta [Rendimiento y métricas](/es/guide/advanced/metrics.md).

## Manuales de operación {#runbooks}

- Escribe guías operativas para el reinicio de nodos, la degradación de Torii, las claves comprometidas, los errores de permisos, el agotamiento del patrocinador de comisiones, las colas atascadas y los síntomas de partición de la red.
- Incluye comprobaciones exactas de solo lectura antes de las operaciones de escritura, sobre todo para el registro de nodos, la concesión de permisos y los cambios de parámetros.
- Mantén los contactos de emergencia y las reglas de escalado fuera del repositorio de la documentación si incluyen datos operativos privados.
- Revisa las guías operativas después de cada incidente, ensayo o actualización importante.

Consulta [Seguridad operativa](/es/guide/security/operational-security.md).

## Copias de seguridad y recuperación {#backups-and-recovery}

- Haz copias de seguridad del almacenamiento de los nodos según el punto de recuperación que exija el despliegue. Detén primero el nodo para que la copia sea coherente.
- Excluye `<data_dir>/state/kura-sumeragi-records` de todas las copias de seguridad e imágenes de disco. Son los registros de seguridad de firma del validador, y una copia antigua no puede evitar que vote dos veces.
- Valida las restauraciones en hosts que no sean de producción. Con el nodo detenido, ejecuta `iroha3d --config <file> --check-storage` para confirmar que los bloques se pueden leer, y `--check-replay` para volver a ejecutarlos y comparar los resultados con los certificados.
- Después de restaurar o clonar los datos de un validador, inícialo una vez con `--sumeragi-storage-restored`. Restaura como máximo `f` validadores a la vez.
- Asegúrate de poder recuperar el génesis firmado, los metadatos de la versión, la configuración de los nodos y los registros de custodia de claves aunque un host de validador no esté disponible.
- Documenta si un procedimiento de recuperación sincroniza desde otros nodos, restaura desde una copia de seguridad o sustituye un nodo con fallos por una identidad nueva.
- No pruebes nunca los procedimientos de restauración por primera vez durante un incidente en producción.

## Gestión de cambios {#change-management}

- Trata los cambios de configuración en la cadena como transacciones que requieren revisión, lecturas de comprobación previa, autorización y verificación posterior al cambio.
- Para cambiar los ajustes de un nodo, edita su archivo, compruébalo con `--check-config` y reinicia el nodo. No existe ninguna interfaz remota que los cambie.
- Reinicia los validadores de uno en uno y espera a que cada uno se ponga al día antes de reiniciar el siguiente.
- Despliega las actualizaciones del binario de los nodos con un plan de compatibilidad y un punto de decisión para la reversión.
- Evita cambiar la topología de nodos, los ajustes de consenso y la carga de trabajo de las aplicaciones en la misma ventana de mantenimiento, salvo que el plan de migración lo exija.
- Registra los hashes de las transacciones y las alturas de bloque de los cambios operativos.

Consulta [Recarga en caliente](/es/guide/advanced/hot-reload.md) y [Matriz de compatibilidad](/es/reference/compatibility-matrix.md).

## Revisiones de capacidad {#capacity-reviews}

- Repite las pruebas de carga cuando cambien el número de validadores, el hardware, la ubicación en la red, la composición de la carga de trabajo o los parámetros del consenso.
- Mide el calentamiento, el estado estable y la carga máxima esperada en lugar de basarte en una muestra corta del rendimiento en el mejor de los casos.
- Compara el rendimiento aceptado con el rendimiento confirmado y la profundidad de la cola. Si los TPS enviados superan los TPS confirmados y las colas crecen, la red ha sobrepasado su límite sostenible.
