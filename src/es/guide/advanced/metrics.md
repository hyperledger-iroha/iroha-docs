---
translation_locale: es
translation_source: /guide/advanced/metrics.md
translation_source_hash: 56ee8f65049625c1541eddcc079237aea261c5d3744205fb81deca0c55c85ff1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Rendimiento y métricas {#performance-and-metrics}

El rendimiento de Iroha depende de la carga de trabajo, la topología de validadores, las condiciones de la red y los ajustes de consenso. Por eso, una sola cifra de TPS solo es útil cuando está ligada a una prueba de rendimiento con una configuración fija.

Para planificar la capacidad, trata el rendimiento como un margen de operación:

- la red acepta la tasa de transacciones solicitada
- la latencia de confirmación, es decir, el tiempo desde que se ejecuta una propuesta hasta que se confirma su bloque, se mantiene dentro del objetivo previsto
- las colas de transacciones se mantienen acotadas
- el consenso no depende de cambios de vista repetidos ni de rutas de recuperación

Usa esta página para estimar si un despliegue tiene un rendimiento alto, medio o bajo para un número de nodos, un umbral de latencia de red y unos TPS objetivo determinados.

## Qué medir {#what-to-measure}

Empieza por la instantánea pública del nodo y la recopilación de Prometheus, y después usa la CLI para consultar el estado de consenso, que exige autenticación de operador. El nodo de destino debe tener permitida la clave de operador, que se carga solo en tiempo de ejecución. Su ruta debe ser absoluta, y solo su propietario puede tener permiso para leer el archivo. Una red local creada con `kagami localnet generate` ya incluye una clave de operador preparada:

```bash
export TORII=http://127.0.0.1:8080
export OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

curl -s -H 'Accept: application/json' "$TORII/status" | jq .
curl -s "$TORII/metrics" > metrics.prom

iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi status
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi diagnostics

iroha --config ./localnet/client.toml ledger parameter list all
```

`ops sumeragi lanes` muestra el mismo estado para cada carril de consenso, y `ops sumeragi evidence list` muestra las conductas indebidas de validadores que se han registrado.

La red pública Taira es útil para conocer la forma de las instantáneas anónimas de un nodo. Sus diagnósticos de operador no están disponibles, de forma intencionada, sin una clave de operador de Taira:

```bash
TAIRA=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TAIRA/status" \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS "$TAIRA/v1/time/now" \
  | jq '{now, offset_ms}'
```

No uses las observaciones de una red de pruebas pública como cifras de capacidad de producción de tu propio despliegue.

Lo que muestra un nodo depende de `telemetry_profile` en su archivo de nodo:

| Perfil | `/status` | Estado, carriles y diagnósticos firmados | `/metrics` | Parámetros de consenso firmados |
| -------------------- | --------- | ------------------------------------- | ---------- | --------------------------- |
| `disabled` | no | no | no | no |
| `operator` (predeterminado) | sí | sí | no | no |
| `extended` | sí | sí | sí | no |
| `developer` | sí | sí | no | sí |
| `full` | sí | sí | sí | sí |

```toml
telemetry_profile = "full"
```

`/status` y `/metrics` no necesitan firma, así que no los expongas a Internet sin control de acceso. Las redes locales generadas usan `extended`. En ellas, `ops sumeragi params` se rechaza hasta que selecciones `full`, pero `iroha ledger parameter list all` lee los mismos parámetros en la cadena.

## Bandas de rendimiento {#performance-bands}

Usa estas bandas para una ejecución observada con un rendimiento objetivo de `Y` TPS y un límite de latencia previsto de `L` milisegundos. Ejecuta la carga de trabajo el tiempo suficiente para incluir el calentamiento, el estado estable y al menos un período de la carga máxima esperada.

| Banda | Condiciones | Significado |
| --- | --- | --- |
| Alta | El rendimiento aceptado es igual o superior a `Y`, la latencia de confirmación p95 es inferior a `0.8 * L`, las colas se mantienen por debajo del 10% de su capacidad y los contadores de cambios de vista y de recuperación no varían | El despliegue tiene margen para la carga de trabajo solicitada |
| Media | El rendimiento aceptado se acerca a `Y`, la latencia de confirmación p95 es inferior a `L`, las colas son estables por debajo del 50% de su capacidad y los cambios de vista son poco frecuentes | El despliegue funciona, pero su tolerancia a los picos es limitada |
| Baja | El rendimiento aceptado es inferior a `Y`, la latencia de confirmación p95 supera `L`, las colas crecen durante la ejecución o los contadores de cambios de vista o de contrapresión aumentan de forma continua | La carga de trabajo solicitada supera al menos un cuello de botella |

La regla clave es la tendencia de la cola. Si los TPS enviados superan los TPS confirmados y la cola sigue creciendo, el despliegue está sobrecargado aunque las muestras cortas parezcan buenas.

## Número de nodos y quórum {#node-count-and-quorum}

Más validadores mejoran la tolerancia a fallos, pero aumentan los costes de coordinación, de firmas y de difusión en la red. La primera versión publicada del protocolo Sumeragi exige:

- un comité de votación exacto de `n = 3f + 1`
- `4 <= n <= 31`, por lo que los tamaños válidos son 4, 7, 10 y así sucesivamente
- un quórum de confirmación de `2f + 1`
- los nodos observadores sincronizan bloques, pero no votan ni proponen

| Validadores | Margen de fallos | Quórum de confirmación | Nota sobre la capacidad |
| --- | --- | --- | --- |
| 4 | 1 | 3 | Mínimo habitual para tolerar un fallo |
| 7 | 2 | 5 | Más resiliente, con más tráfico de votos y de propagación |
| 10 | 3 | 7 | Mayor coste de coordinación; importa más ajustar la red y la entrada de tráfico |
| 31 | 10 | 21 | Comité máximo de la primera versión; mide con cuidado el coste de coordinación y de firmas |

La generación del génesis y la validación al inicio rechazan los tamaños de comité no conformes; no hagas pruebas de rendimiento con una topología que la versión no puede admitir.

Al evaluar «X nodos», separa los validadores con voto de los observadores. Añadir observadores suele costar menos que añadir validadores, pero los observadores también consumen propagación de bloques, sincronización de bloques, disco y ancho de banda de red.

## Factores que influyen en el rendimiento {#factors-that-influence-performance}

### Forma de la carga de trabajo {#workload-shape}

Los mismos TPS pueden resultar baratos o caros según lo que haga cada transacción. Registra:

- número de instrucciones por transacción
- número de firmas y algoritmos de firma
- tamaño en bytes de la transacción y tamaño de la carga útil descomprimida
- proporción entre lecturas y escrituras
- tamaño de los metadatos y operaciones con activos
- coste de ejecución de contratos inteligentes, disparadores e IVM
- carga de consultas que se ejecuta en los mismos nodos

Las transacciones pequeñas de transferencia no representan cargas de trabajo con muchos contratos o muchos metadatos.

### Cadencia del consenso {#consensus-cadence}

La instantánea de los parámetros efectivos de Sumeragi contiene la cadencia de bloques firmada e inmutable y el límite de desviación del reloj:

- `block_cadence_ms`
- `max_clock_drift_ms`

Inspecciónalos con:

```bash
iroha --config ./localnet/client.toml ledger parameter list all | jq .sumeragi
```

`block_cadence_ms` queda confirmado en el génesis firmado y no puede cambiar; no es un ajuste que se pueda modificar en funcionamiento. Compara redes con distintos datos de génesis firmado solo como escenarios de rendimiento independientes. En cuanto aparecen cambios de vista, solicitudes de cargas útiles que faltan o contrapresión, una cadencia más corta suele hacer más visible la sobrecarga en lugar de aumentar el rendimiento sostenible.

### Límites de bloques candidatos y de entrada {#candidate-and-ingress-bounds}

El tamaño de un bloque es un parámetro en la cadena, por lo que todos los validadores aplican los mismos límites: el número máximo de transacciones (`max_transactions` en los parámetros de bloque) y la carga útil máxima (`max_block_bytes` en los parámetros de Sumeragi).

Los ajustes de tiempos son locales de cada nodo. Déjalos sin definir salvo que una medición revele un problema. Cada uno toma un valor predeterminado adecuado al número de validadores:

| Ajuste del nodo | Qué controla |
| ------------------------------------------- | ---------------------------------------------------------------- |
| `sumeragi.view_timeout_base_ms` | Espera antes de que un nodo descarte a un líder (2000 ms, o 3000 ms a partir de 10 validadores) |
| `sumeragi.view_timeout_max_ms` | Espera máxima tras fallos repetidos (30 000 ms) |
| `sumeragi.build_timeout_ms` | Tiempo que un líder puede dedicar a construir un bloque |
| `sumeragi.rebroadcast_interval_ms` | Con qué frecuencia un nodo vuelve a enviar su estado de consenso |
| `sumeragi.fetch_retry_ms` | Tiempo antes de pedir a otro nodo un cuerpo de bloque que falta |
| `sumeragi.sync_batch`, `sumeragi.sync_retry_ms` | Tamaño y tiempo de reintento de las solicitudes de puesta al día |
| `sumeragi.max_observers` | Número de observadores de los que un nodo lleva el seguimiento (64) |

El nodo comprueba estos valores en conjunto al iniciarse y rechaza una combinación que pueda detener el avance. Compara la instantánea de diagnóstico con la memoria del proceso y las métricas de Sumeragi que aparecen más abajo antes de cambiar los valores de uno en uno:

```bash
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi diagnostics
```

### Condiciones de la red {#network-conditions}

El rendimiento del consenso es sensible a:

- el RTT entre validadores
- la variación de la latencia y la pérdida de paquetes
- ancho de banda para las cargas útiles de los bloques. El líder divide cada carga útil en partes con código de borrado (Reed-Solomon, RS16), por lo que los validadores envían más bytes de los que contiene el bloque
- los enlaces asimétricos entre regiones
- el comportamiento de NAT, firewalls o nodos de retransmisión que retrasa la conexión entre nodos

Como regla de planificación, fija un límite de latencia previsto lo bastante alto para cubrir varios viajes de ida y vuelta entre validadores, además del tiempo de ejecución y de confirmación en disco. Si el RTT de red p95 ya está cerca de la latencia de confirmación p95 deseada, el objetivo no es realista.

### Colas y límites de admisión {#queues-and-admission-limits}

Los ajustes de admisión y de cola definen cuánta presión puede absorber un nodo durante un pico:

- `queue.capacity`
- `queue.capacity_per_user`
- `queue.max_retained_bytes`
- `queue.transaction_time_to_live_ms`
- los límites de transacción del génesis, como el máximo de firmas, instrucciones, bytes y bytes descomprimidos
- límites de las colas P2P, como `network.p2p_queue_cap_high` y `network.p2p_queue_cap_low`

Una capacidad de cola alta puede ocultar la sobrecarga durante un tiempo, pero no aumenta el rendimiento sostenible. Una cola estable es buena señal; una cola que crece es trabajo pendiente acumulado.

### Hardware y almacenamiento {#hardware-and-storage}

Mide todos los validadores, no solo el líder:

- la saturación de la CPU durante la validación, la verificación de firmas y la ejecución
- la presión sobre la memoria de las colas, las instantáneas y los búferes de recuperación de cargas útiles
- la latencia de escritura en disco del almacenamiento de bloques y de las instantáneas
- la saturación de la red en transmisión y recepción
- los ajustes opcionales de aceleración por hardware cuando los usa la carga de trabajo

El validador con voto más lento puede determinar la latencia de la red en los percentiles más altos.

## Señales de Prometheus {#prometheus-signals}

Los nombres de las métricas proceden del [catálogo de telemetría](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_telemetry/src/metrics/catalog_v2.tsv) incluido en el repositorio. Aun así, la disponibilidad y el muestreo de las series dependen de las características de compilación y de `telemetry_profile`, así que inspecciona `/metrics` en el nodo de destino antes de crear un panel.

Las series de Sumeragi llevan la etiqueta `lane`. Su valor es `global` para la cadena principal o el número de un carril.

Entre las señales habituales están:

| Señal | Ejemplos de Prometheus | Qué observar |
| --- | --- | --- |
| Rendimiento aceptado | `sum(rate(txs{type="accepted"}[5m]))` | Debería igualar o superar los TPS objetivo en estado estable |
| Rechazos | `sum(rate(txs{type="rejected"}[5m]))` | El plan de pruebas debería poder explicarlos |
| Latencia de confirmación | `histogram_quantile(0.95, sum by (le, lane) (rate(sumeragi_commit_latency_ms_bucket[5m])))` | Compara p95/p99 con el límite de latencia previsto |
| Latencia de aplicación | `histogram_quantile(0.95, sum by (le, lane) (rate(sumeragi_apply_latency_ms_bucket[5m])))` | Tiempo desde la confirmación hasta el almacenamiento duradero; los discos lentos lo aumentan |
| Avance | `sumeragi_committed_height`, `sumeragi_applied_height` | Ambas deben subir juntas bajo carga |
| Profundidad de la cola | `queue_size`, `sumeragi_tx_queue_depth` | Debería mantenerse acotada durante la carga máxima |
| Saturación de la cola | `sumeragi_tx_queue_saturated` | Los valores distintos de cero que se mantienen en el tiempo indican sobrecarga |
| Cambios de vista | `view_changes`, `rate(sumeragi_view_changes_total[5m])`, `rate(sumeragi_timeout_votes_total[5m])` | Los valores crecientes indican problemas de tiempos, topología, carga útil o red |
| Mensajes descartados | `sum by (lane, queue) (rate(sumeragi_dropped_total[5m]))`, `p2p_dropped_posts`, `p2p_dropped_broadcasts` | Los descartes bajo carga suelen explicar los picos de latencia |
| Puesta al día y cuerpos que faltan | `sum by (lane, kind) (rate(sumeragi_fetch_requests_total[5m]))` | Una tasa constante significa que al nodo le siguen faltando bloques (`sync`) o cuerpos de bloque (`body`) |
| Consenso detenido | `sumeragi_halted` | Cualquier valor de 1 requiere un operador; la etiqueta `reason` indica el motivo |
| Firma | `sumeragi_signer_present`, `sumeragi_abstaining`, `sumeragi_unanchored` | Muestra si este nodo vota. Un validador con una clave sin anclar no firma |

En los nodos compilados a partir de [`cc18295e96`](https://github.com/hyperledger-iroha/iroha/commit/cc18295e9677e079d2e3eabe283e80e5e31bd7f3), la métrica `torii_websocket_connections_active` cuenta las conexiones WebSocket desde que se completa el cambio de protocolo hasta la desconexión. Seleccione `stream="blocks"` para `/v1/blocks/stream` y `stream="events"` para `/v1/events/ws`. La revisión `ccca3ef0fa` que sirve de base para esta guía no ofrece esta métrica.

Cuando un valor solo existe en `/v1/sumeragi/status`, como el líder actual, guarda la instantánea JSON en los mismos artefactos de la ejecución que los datos recopilados con Prometheus.

El árbol de código fuente incluye un panel de Grafana, [`sumeragi_consensus.json`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/dashboards/grafana/sumeragi_consensus.json), y alertas de Prometheus, [`sumeragi_rules.yml`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/dashboards/alerts/sumeragi_rules.yml), para estas series. Las alertas cubren el consenso detenido, las confirmaciones estancadas, un nodo a la espera de aplicar un bloque y una clave sin anclar.

Para una revisión rápida sin Prometheus, `iroha_monitor` muestra en la terminal una vista de uno o varios nodos:

```bash
cargo run -p iroha_monitor -- --attach http://127.0.0.1:8080
```

## Flujo de trabajo de estimación {#estimation-workflow}

1. Define el escenario:
   - número de validadores y número de observadores
   - modo de consenso
   - TPS objetivo
   - límites previstos de latencia de confirmación p95 y p99
   - combinación de transacciones
   - RTT de red, variación de la latencia y ancho de banda esperados
2. Registra la configuración efectiva:

   ```bash
   iroha --config ./localnet/client.toml ledger parameter list all \
     > artifacts/parameters.json
   iroha --config ./localnet/client.toml \
     --operator-private-key-file "$OPERATOR_KEY_FILE" \
     --output-format json ops sumeragi status \
     > artifacts/sumeragi-status.json
   iroha --config ./localnet/client.toml \
     --operator-private-key-file "$OPERATOR_KEY_FILE" \
     --output-format json ops sumeragi diagnostics \
     > artifacts/sumeragi-diagnostics.json
   ```

3. Ejecuta la carga de trabajo con los TPS objetivo.
4. Captura el estado y las métricas al principio, en la mitad y al final de la ejecución.
5. Clasifica la ejecución con la tabla de bandas de rendimiento.
6. Si la banda es Media o Baja, cambia un solo factor cada vez y repite.

## Plantilla de informe de rendimiento {#benchmark-report-template}

Publica cifras de rendimiento solo con el contexto suficiente para reproducirlas:

- el commit de Iroha, la versión y las características de compilación habilitadas
- el número de validadores y de observadores
- modo de consenso y cadencia de bloques firmada
- el comité exacto de `3f + 1`, el quórum y la lista de observadores
- límites de bloque en la cadena, ajustes de tiempos de `sumeragi` y límites de `network` y `queue`
- el perfil de telemetría
- los detalles del hardware, el almacenamiento y el sistema operativo (OS)
- los supuestos sobre RTT de red, variación de la latencia, pérdida de paquetes y ancho de banda
- la combinación de transacciones y los tamaños de las cargas útiles
- los TPS ofrecidos y la duración de la ejecución
- los TPS aceptados y rechazados
- la latencia de confirmación p50/p95/p99
- la profundidad y la saturación de la cola
- cambios de vista, mensajes descartados y solicitudes de puesta al día
- el uso de CPU, memoria, disco y red de cada validador

Sin estos detalles, una cifra de TPS debe considerarse anecdótica.

## Páginas relacionadas {#related-pages}

- [Pruebas de caos con Izanami](./chaos-testing.md)
- [Endpoints de Torii](../../reference/torii-endpoints.md)
- [Operar Iroha 3 con la CLI](../../get-started/operate-iroha-via-cli.md)
- [Referencia de configuración del nodo](../../reference/peer-config/params.md)
