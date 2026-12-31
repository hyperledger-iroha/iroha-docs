---
translation_locale: es
translation_source: /guide/best-practices/operations.md
translation_source_hash: 08b7cd72ef330f75260c2d29121e61be5cdcf44bd0121ef4f629bab2677c04ea
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+codex+reviewed-first-release-source-amendment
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

- Escriba runbooks para el reinicio de pares de red, degradación Torii, compromiso de claves, errores de permisos, agotamiento de patrocinadores de tarifas, colas atascadas y síntomas de partición de red.
- Incluye comprobaciones exactas de solo lectura antes de las operaciones de escritura, sobre todo para el registro de nodos, la concesión de permisos y los cambios de parámetros.
- Mantén los contactos de emergencia y las reglas de escalado fuera del repositorio de la documentación si incluyen datos operativos privados.
- Revisa las guías operativas después de cada incidente, ensayo o actualización importante.

Consulta [Seguridad operativa](/es/guide/security/operational-security.md).

Compara varias muestras de distintos nodos. Los ejemplos usan una red local.

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

### Consenso detenido {#stalled-consensus}

`blocks` es la altura del libro mayor, `peers` cuenta los nodos conectados y `queue_size` cuenta las transacciones en espera. Los validadores no crean bloques vacíos, así que es normal que la altura no cambie en una red inactiva.

Si hay trabajo en cola y la altura se estanca en todos los nodos, comprueba el cuórum y restablece la conectividad. Avisa al equipo de guardia si no se reanudan las confirmaciones.

::: details Comprobaciones rápidas · Sumeragi

Empieza por la instantánea pública del nodo y la recopilación de Prometheus, y después usa la CLI para consultar el estado de consenso, que exige autenticación de operador. El nodo de destino debe tener permitida la clave de operador, que se carga solo en tiempo de ejecución. Su ruta debe ser absoluta, y solo su propietario puede tener permiso para leer el archivo. Una red local creada con `kagami localnet generate` ya incluye una clave de operador preparada:

```bash
export TORII=http://127.0.0.1:8080
export OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

curl -fsS -H 'Accept: application/json' "$TORII/status" | jq .
curl -fsS "$TORII/metrics" | grep -E '^sumeragi_(halted|committed_height|applied_height)'

iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi status
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi diagnostics
```

:::

| Señal | Ejemplos de Prometheus | Qué observar |
| --- | --- | --- |
| Avance | `sumeragi_committed_height`, `sumeragi_applied_height` | Ambas deben subir juntas bajo carga |
| Cambios de vista | `view_changes`, `rate(sumeragi_view_changes_total[5m])`, `rate(sumeragi_timeout_votes_total[5m])` | Los valores crecientes indican problemas de tiempos, topología, carga útil o red |
| Consenso detenido | `sumeragi_halted` | Cualquier valor de 1 requiere un operador; la etiqueta `reason` indica el motivo |

[Número de nodos y quórum](/es/guide/advanced/metrics.md#node-count-and-quorum) · [Qué medir](/es/guide/advanced/metrics.md#what-to-measure)

### Torii tarda en responder o no está disponible {#torii-degraded}

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

`/readyz` devuelve `Ready` cuando la admisión de consenso está disponible. Devuelve `503` mientras el controlador de consenso no existe o está detenido, cuando el nodo funciona en el modo de emergencia Fast o cuando un puente ISO 20022 habilitado no puede guardar sus registros de auditoría. Usa `/readyz` para controlar el paso del tráfico y `/livez` para decidir los reinicios.

**Verificar**

Retira del servicio los nodos que no estén listos. Si solo fallan las lecturas externas, revisa el proxy. Restablece el tráfico tras obtener `Ready` y una lectura correcta.

### Saturación de la cola {#queue-saturation}

La regla clave es la tendencia de la cola. Si los TPS enviados superan los TPS confirmados y la cola sigue creciendo, el despliegue está sobrecargado aunque las muestras cortas parezcan buenas.

::: details Comprobaciones rápidas · /metrics

```bash
curl -fsS --max-time 10 http://127.0.0.1:8080/metrics | grep -E '^(queue_size|sumeragi_tx_queue_(depth|saturated))'
```

| Perfil | `/status` | Estado, carriles y diagnósticos firmados | `/metrics` | Parámetros de consenso firmados |
| -------------------- | --------- | ------------------------------------- | ---------- | --------------------------- |
| `disabled` | no | no | no | no |
| `operator` (predeterminado) | sí | sí | no | no |
| `extended` | sí | sí | sí | no |
| `developer` | sí | sí | no | sí |
| `full` | sí | sí | sí | sí |

:::

| Señal | Ejemplos de Prometheus | Qué observar |
| --- | --- | --- |
| Profundidad de la cola | `queue_size`, `sumeragi_tx_queue_depth` | Debería mantenerse acotada durante la carga máxima |
| Saturación de la cola | `sumeragi_tx_queue_saturated` | Los valores distintos de cero que se mantienen en el tiempo indican sobrecarga |

**Verificar**

Reduce los envíos y reintentos. Auméntalos gradualmente cuando se vacíe la cola, desaparezca la saturación y avancen los bloques.

### Recuperar un validador {#validator-recovery}

Si el almacenamiento está intacto, corrige los errores de configuración y reinicia normalmente. Si se perdieron datos, sigue el procedimiento de restauración de abajo.

```bash
iroha3d --config node/config.toml --check-config
```

Valida la configuración resuelta y el material del génesis disponible, y termina sin abrir sockets de red. El daemon imprime `Ready` cuando la configuración y el génesis son válidos, o `Pending` cuando la configuración es válida pero el bloque génesis no está disponible localmente. Como en un inicio real, si falta una identidad de transporte de SoraNet o de streaming, se crea primero.

::: warning `--sumeragi-assert-fresh-key`
No uses nunca esta opción con un validador que haya perdido sus datos. Un validador así no firma nada hasta que los nodos en ejecución han vuelto a registrar su clave. En un paquete de `kagami localnet generate`, crea el archivo vacío `nodes/peerN/state/sumeragi-reanchor` para iniciar el validador de esta forma una sola vez.
:::

**Verificar**

Comprueba que el nodo se sincronice con los demás y vuelva a votar antes de intervenir en otro validador.

| Señal | Ejemplos de Prometheus | Qué observar |
| --- | --- | --- |
| Avance | `sumeragi_committed_height`, `sumeragi_applied_height` | Ambas deben subir juntas bajo carga |
| Firma | `sumeragi_signer_present`, `sumeragi_abstaining`, `sumeragi_unanchored` | Muestra si este nodo vota. Un validador con una clave sin anclar no firma |

### Restaurar una copia de seguridad {#restore-backup}

Detén el validador original. Comprueba la copia restaurada sin conexión. Si falla alguna comprobación, mantenlo detenido y avisa al equipo de guardia.

Valida las restauraciones en hosts que no sean de producción. Con el nodo detenido, ejecuta `iroha3d --config <file> --check-storage` para confirmar que los bloques se pueden leer, y `--check-replay` para volver a ejecutarlos y comparar los resultados con los certificados.

```bash
iroha3d --config node/config.toml --check-storage && \
  iroha3d --config node/config.toml --check-replay
```

Después de restaurar o clonar los datos de un validador, inícialo una vez con `--sumeragi-storage-restored`. Restaura como máximo `f` validadores a la vez.

**Verificar**

Comprueba que el nodo se sincronice con los demás y vuelva a votar antes de intervenir en otro validador.

[`--sumeragi-storage-restored`](/es/reference/iroha3d-cli.md#arg-sumeragi-storage-restored)

## Copias de seguridad y recuperación {#backups-and-recovery}

- Haz copias de seguridad del almacenamiento de los nodos según el punto de recuperación que exija el despliegue. Detén primero el nodo para que la copia sea coherente.
- Excluye `<data_dir>/state/kura-sumeragi-records` de todas las copias de seguridad e imágenes de disco. Son los registros de seguridad de firma del validador, y una copia antigua no puede evitar que vote dos veces.
- Asegúrate de poder recuperar el génesis firmado, los metadatos de la versión, la configuración de los nodos y los registros de custodia de claves aunque un host de validador no esté disponible.
- Documenta si un procedimiento de recuperación sincroniza desde otros nodos, restaura desde una copia de seguridad o sustituye un nodo con fallos por una identidad nueva.
- No pruebes nunca los procedimientos de restauración por primera vez durante un incidente en producción.

[Restaurar una copia de seguridad](#restore-backup)

## Gestión de cambios {#change-management}

- Trata los cambios de configuración en la cadena como transacciones que requieren revisión, lecturas de comprobación previa, autorización y verificación posterior al cambio.
- Para cambiar los ajustes de un nodo, edita su archivo, compruébalo con `--check-config` y reinicia el nodo. No existe ninguna interfaz remota que los cambie.
- Reinicia los validadores de uno en uno y espera a que cada uno se ponga al día antes de reiniciar el siguiente.
- Despliega las actualizaciones del binario de los nodos con un plan de compatibilidad y un punto de decisión para la reversión.
- Antes de instalar una versión del software de un par, compruebe que implementa la selección de ejecución autenticada de la red y el historial posterior a su punto de control de inicio. Los cambios en las definiciones del protocolo requieren una transición de selección cualificada y regida por la gobernanza; después de la activación, la recuperación utiliza una transición correctiva en lugar de volver a un binario incompatible.
- Evita cambiar la topología de nodos, los ajustes de consenso y la carga de trabajo de las aplicaciones en la misma ventana de mantenimiento, salvo que el plan de migración lo exija.
- Registra los hashes de las transacciones y las alturas de bloque de los cambios operativos.

Consulta [Recarga en caliente](/es/guide/advanced/hot-reload.md) y [Matriz de compatibilidad](/es/reference/compatibility-matrix.md).

## Revisiones de capacidad {#capacity-reviews}

- Repite las pruebas de carga cuando cambien el número de validadores, el hardware, la ubicación en la red, la composición de la carga de trabajo o los parámetros del consenso.
- Mide el calentamiento, el estado estable y la carga máxima esperada en lugar de basarte en una muestra corta del rendimiento en el mejor de los casos.
- Compara el rendimiento aceptado con el rendimiento confirmado y la profundidad de la cola. Si los TPS enviados superan los TPS confirmados y las colas crecen, la red ha sobrepasado su límite sostenible.
