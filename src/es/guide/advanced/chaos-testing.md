---
translation_locale: es
translation_source: /guide/advanced/chaos-testing.md
translation_source_hash: 456f768fa98afb0c0ac8d40089c9a7bcf7297f8b1b9870de2fc4f570edac89fd
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Pruebas de caos con Izanami {#chaos-testing-with-izanami}

Izanami es una herramienta de pruebas de caos del espacio de trabajo original de Iroha. Inicia un clúster local desechable de Iroha, envía una carga de trabajo configurable e inyecta fallos en los nodos seleccionados para que los operadores comprueben si la red sigue avanzando en condiciones de fallo controlado.

Usa Izanami para comprobar la resiliencia antes de producción, reproducir regresiones y ajustar el consenso. No lo dirijas a una red de producción: la herramienta está diseñada para controlar los nodos que inicia, lo que incluye reinicios de nodos, borrados del almacenamiento, particiones temporales entre nodos de confianza y presión local sobre la CPU o el disco.

## Requisitos previos {#prerequisites}

Ejecuta Izanami desde el [repositorio del código fuente de Iroha](https://github.com/hyperledger-iroha/iroha), no desde este repositorio de documentación:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
cargo build -p izanami
```

Hay que autorizar explícitamente al binario a crear y manipular nodos en red. Pasa `--allow-net` en todas las ejecuciones sin TUI, o habilita `allow_net` en la TUI.

```bash
cargo run -p izanami -- --allow-net --peers 4 --faulty 1 --duration 120s
```

Para configurar una ejecución de forma interactiva:

```bash
cargo run -p izanami -- --tui --allow-net
```

Izanami guarda los ajustes de cada ejecución en el directorio de configuración del usuario. La TUI parte de los ajustes guardados, y las opciones que pases los sustituyen. Las ejecuciones sin `--tui` usan solo las opciones y sus valores predeterminados. Revisa los ajustes que se muestran antes de iniciar una ejecución.

## Ejecución de referencia {#baseline-run}

Empieza con una única línea base reproducible antes de añadir fallos graves:

```bash
cargo run -p izanami -- \
  --allow-net \
  --peers 4 \
  --faulty 1 \
  --duration 5m \
  --target-blocks 100 \
  --progress-interval 15s \
  --progress-timeout 120s \
  --latency-p95-threshold 2s \
  --tps 15 \
  --max-inflight 32 \
  --submitters 1 \
  --seed 42
```

`--peers` debe ser un grupo de validadores válido de `3f + 1` nodos: 4, 7, 10 y así sucesivamente hasta 31. `--faulty` no puede superar `f`, de modo que una ejecución con cuatro nodos admite un nodo defectuoso.

Esta ejecución solo se completa correctamente si el clúster alcanza el bloque objetivo solicitado, sigue avanzando dentro del tiempo de espera y se mantiene por debajo del umbral opcional del intervalo entre bloques p95.

Guarda junto con los registros de actividad el comando, la semilla, el commit de Iroha, el número de nodos, el número de nodos defectuosos, el perfil de carga de trabajo, los TPS objetivo y el umbral de latencia. Sin estos valores, otro operador no puede reproducir el mismo patrón de fallos.

## Perfiles de carga de trabajo {#workload-profiles}

Izanami tiene dos perfiles de carga de trabajo:

| Perfil | Úsalo para | Notas |
| -------- | -------------------------------------------------- | -------------------------------------- |
| `stable` | Ejecuciones prolongadas y comprobaciones de rendimiento reproducibles | Prioriza las recetas cuya ejecución es segura |
| `chaos` | Cobertura de las rutas de fallo | Incluye recetas no válidas de forma intencionada |

Usa primero el perfil estable:

```bash
cargo run -p izanami -- --allow-net --workload-profile stable --seed 42
```

Cambia al perfil de caos cuando ya conozcas bien la línea base:

```bash
cargo run -p izanami -- --allow-net --workload-profile chaos --seed 42
```

Las recetas de despliegue de contratos están deshabilitadas en las ejecuciones estables, salvo que se permitan explícitamente:

```bash
cargo run -p izanami -- \
  --allow-net \
  --workload-profile stable \
  --allow-contract-deploy-in-stable
```

Usa `--nexus` cuando la ejecución deba usar los valores predeterminados de SORA Nexus incluidos en el espacio de trabajo original. Estos valores también seleccionan el consenso NPoS.

Usa `--diagnostic-dir <DIR>` para conservar una copia de los diagnósticos de los nodos. Izanami elimina el clúster cuando termina la ejecución.

## Controles de fallos {#fault-controls}

Cuando `--faulty` es mayor que cero, debe haber al menos un escenario de fallo habilitado. Los fallos están habilitados de forma predeterminada, y las opciones booleanas se pueden desactivar con `=false`. Izanami espera entre 5 y 20 segundos entre un fallo y otro; cambia el intervalo con `--fault-interval-min` y `--fault-interval-max`.

| Fallo | Opción de la CLI | Qué pone a prueba |
| ------------------------ | ------------------------------------------ | ------------------------------------------ |
| Caída y reinicio | `--fault-enable-crash-restart` | Pérdida y recuperación del proceso de un nodo |
| Borrar el almacenamiento y reiniciar | `--fault-enable-wipe-storage` | Recuperación cuando falta el estado local |
| Envío masivo de transacciones no válidas | `--fault-enable-spam-invalid-transactions` | Rutas de admisión y de rechazo |
| Latencia de red | `--fault-enable-network-latency` | Ralentiza la propagación entre nodos |
| Partición de la red | `--fault-enable-network-partition` | Aislamiento temporal de nodos de confianza |
| Sobrecarga de la CPU | `--fault-enable-cpu-stress` | Presión local sobre la validación y la planificación |
| Saturación del disco | `--fault-enable-disk-saturation` | Presión sobre el almacenamiento local |

Para una ejecución solo con partición de la red:

```bash
cargo run -p izanami -- \
  --allow-net \
  --peers 4 \
  --faulty 1 \
  --duration 5m \
  --fault-window-start 60s \
  --fault-window-end 180s \
  --tps 15 \
  --submitters 1 \
  --max-inflight 32 \
  --fault-enable-crash-restart=false \
  --fault-enable-wipe-storage=false \
  --fault-enable-spam-invalid-transactions=false \
  --fault-enable-network-latency=false \
  --fault-enable-network-partition=true \
  --fault-enable-cpu-stress=false \
  --fault-enable-disk-saturation=false \
  --seed 42
```

Usa `--fault-window-start` y `--fault-window-end` para mantener un período controlado de estado estable antes y después del fallo inyectado. Así es más fácil distinguir el ruido del inicio del efecto del fallo.

## Patrones de escenario {#scenario-shapes}

El [catálogo de escenarios de Izanami](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/izanami_communication_vulnerabilities.md) del repositorio original asocia los patrones habituales de fallo de comunicación en una blockchain con perfiles de la CLI. Puedes modelarlos con las mismas opciones:

| Escenario | Forma habitual |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Carga dirigida | `--faulty 0`, `--tps` alto, un solo emisor, `--max-inflight` alto |
| Fallo transitorio | Habilita la caída y el reinicio solo dentro de una ventana de fallos acotada |
| Detención y recuperación | Usa el mayor valor de `--faulty` que permita el número de nodos, con caída y reinicio |
| Aislamiento del líder | Usa exactamente un nodo defectuoso y solo el fallo de partición de la red; Izanami sigue la telemetría del líder de Sumeragi |

Izanami no puede descartar paquetes de red, por lo que no reproduce los escenarios de pérdida de paquetes.

Para ejecutar el conjunto completo, usa el script de matriz del árbol de código fuente:

```bash
scripts/run_izanami_communication_vulnerability_matrix.sh --mode quick
```

Cambia una sola variable cada vez. Si en la misma ejecución cambias el número de nodos, el perfil de carga de trabajo, la ventana de fallos y el valor de TPS, el resultado es difícil de interpretar.

## Qué observar {#what-to-watch}

Durante la ejecución, observa las mismas señales que se usan para validar el rendimiento:

- el avance de la altura de bloque en todos los nodos en ejecución
- las transacciones enviadas, aceptadas, rechazadas y con el tiempo de espera agotado
- profundidad de la cola, saturación de la cola y contrapresión en los endpoints
- cambios de vista y votos por tiempo de espera agotado
- solicitudes de bloques y cuerpos de bloque que faltan
- la saturación de la CPU, la memoria, el disco y la red en el host que ejecuta los nodos

La línea de registro final `izanami::summary` informa del resultado de la ejecución. Para ver con más detalle la actividad de Izanami, aumenta el nivel de registro con `--log-filter` o `RUST_LOG`:

```bash
RUST_LOG=izanami=debug cargo run -p izanami -- --allow-net --seed 42
```

Compara los intervalos entre bloques p95 con `sumeragi_commit_latency_ms`, los contadores de cambios de vista y la presión de la cola antes de modificar los ajustes de tiempos. Consulta [Rendimiento y métricas](./metrics.md#prometheus-signals).

## Interpretar los resultados {#interpreting-results}

Considera que una ejecución es correcta cuando todos los nodos seleccionados siguen confirmando bloques, el trabajo pendiente no crece sin límite y los fallos dejan de provocar nueva actividad de recuperación después de que termine la ventana configurada.

Considera que una ejecución ha fallado cuando:

- el avance de los bloques se detiene durante más tiempo que `--progress-timeout`
- las alturas de los nodos divergen y no vuelven a converger
- la latencia p95 supera `--latency-p95-threshold`
- las colas crecen durante el resto de la ejecución después de que se cierre una ventana de fallos
- la carga de trabajo seleccionada no explica las transacciones rechazadas o con el tiempo de espera agotado
- la recuperación tras un reinicio de nodo, un borrado del almacenamiento o una partición requiere una limpieza manual

Después de un fallo, repite la ejecución con la misma semilla y un tipo de fallo menos. Así la carga de trabajo y los tiempos siguen siendo reproducibles mientras acotas el origen del problema.

## Páginas relacionadas {#related-pages}

- [Rendimiento y métricas](./metrics.md)
- [Ejecutar Iroha en hardware físico](./running-iroha-on-bare-metal.md)
- [Endpoints de Torii](../../reference/torii-endpoints.md)
