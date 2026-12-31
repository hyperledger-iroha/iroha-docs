---
translation_locale: es
translation_source: /reference/iroha3d-cli.md
translation_source_hash: df4940ea13eb53b7eb98ac6edc7d327635f2f49ca6147cfbed99bfffb0a9f6d6
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# `iroha3d` CLI {#iroha3d-cli}

[`iroha` · `iroha3d` · `kagami`](/es/reference/binaries.md)

`iroha3d` es el daemon estándar de los nodos de Iroha 3. El paquete de Cargo se llama `irohad`, así que ejecuta el binario desde una copia de trabajo del repositorio con:

```shell
cargo run --locked -p irohad --bin iroha3d -- --config path/to/config.toml
# With the built binary on your PATH:
iroha3d --config path/to/config.toml
```

En esta página se enumeran las opciones que usan los operadores para iniciar, comprobar y recuperar un nodo.

En la red de pruebas pública Taira, la imagen de versión usa `iroha3d_taira`. Acepta la misma CLI, pero además impone el perfil canónico de Taira para la cadena, los validadores, el almacenamiento y el firmante del entorno de ejecución. Valida una configuración de Taira sin abrir las credenciales del entorno de ejecución de esta forma:

```shell
iroha3d_taira --sora \
  --config /etc/iroha/taira/config.toml \
  --check-config
```

Utilice la versión del perfil canónico de Taira preparada por el operador; la plantilla incluida en el repositorio aún contiene marcadores de posición del despliegue. No la sustituya por la configuración genérica de SORA Nexus o la de producción de SoraFS al realizar pruebas en Taira.

## `--config` {#arg-config}

- **Tipo:** ruta de archivo
- **Alias:** `-c`

Ruta a la [configuración del nodo](/es/reference/peer-config/index.md).

## `--genesis-manifest-json` {#arg-genesis-manifest-json}

- **Tipo:** ruta de archivo

JSON opcional del manifiesto de génesis que se usa para validar el consenso.

## `--check-config` {#arg-check-config}

Valida la configuración resuelta y el material del génesis disponible, y termina sin abrir sockets de red. El daemon imprime `Ready` cuando la configuración y el génesis son válidos, o `Pending` cuando la configuración es válida pero el bloque génesis no está disponible localmente. Como en un inicio real, si falta una identidad de transporte de SoraNet o de streaming, se crea primero.

Añade `--json` para imprimir los valores de compatibilidad de la compilación y de la configuración como un solo objeto JSON.

## `--check-storage` {#arg-check-storage}

- **Tipo:** indicador
- **Incompatible con:** `--check-config`

Lee el almacén de bloques de un nodo detenido sin modificarlo, imprime el bloque almacenado más reciente como un solo objeto JSON y termina con un error si algún bloque no se puede leer. La comprobación rechaza un almacén que pertenece a un nodo en ejecución.

## `--check-replay` {#arg-check-replay}

- **Tipo:** indicador
- **Incompatible con:** `--check-config`, `--check-storage`

Copia el almacén de un nodo detenido en un directorio temporal, restaura allí la instantánea más reciente y vuelve a ejecutar todos los bloques posteriores. El comando imprime el resultado como un solo objeto JSON y termina con un error cuando un bloque no reproduce su resultado certificado. Ejecútalo con una compilación nueva de `iroha3d` antes de actualizar un nodo.

## `--sumeragi-assert-fresh-key` {#arg-sumeragi-assert-fresh-key}

- **Tipo:** indicador

Declara que las claves de consenso de este nodo nunca han firmado para esta cadena. Sumeragi mantiene un registro de seguridad para cada clave y no firma nada hasta saber que el registro no se ha perdido. Usa esta opción una sola vez, en el primer inicio de una clave nueva. No la uses nunca después de una pérdida de datos.

## `--sumeragi-storage-restored` {#arg-sumeragi-storage-restored}

- **Tipo:** indicador
- **Incompatible con:** `--sumeragi-assert-fresh-key` y las opciones de comprobación

Aparta los registros de seguridad restaurados para que el nodo compruebe su historial con otros validadores antes de firmar. Usa esta opción una sola vez después de restaurar o clonar una imagen de disco que contenga los registros, o cuando no estés seguro. Restaura a la vez, como máximo, `f` validadores de un comité de `3f + 1`.

## Puntos de control del entorno de ejecución {#runtime-checkpoints}

Un paquete de punto de control permite que un nodo nuevo empiece desde un estado reciente en lugar de ejecutar toda la cadena.

- `--receive-runtime-checkpoint-from <URL>` descarga un paquete desde la dirección de Torii de otro nodo, lo verifica y reproduce el bloque siguiente en una copia.
- `--runtime-checkpoint-output <NEW_DIRECTORY>` selecciona un directorio privado nuevo para el paquete.
- `--runtime-checkpoint-api-token-file <PRIVATE_FILE>` proporciona el token de API cuando el otro nodo lo exige.
- `--check-replay --export-runtime-checkpoint <HEIGHT>` crea un paquete a partir de un punto de control que conserva este nodo.

Estos comandos no inician el nodo.

## `--trace-config` {#arg-trace-config}

- **Tipo:** indicador
- **Entorno:** `TRACE_CONFIG`

Activa los registros de traza mientras se leen y analizan las capas de configuración.

## `--config-blake3` {#arg-config-blake3}

- **Tipo:** resumen criptográfico BLAKE3 de 64 dígitos hexadecimales
- **Requiere:** `--config`

Exige que los bytes del archivo de configuración coincidan con el resumen proporcionado. Un archivo vinculado a su integridad debe estar aplanado; no puede contener `extends`.

## `--terminal-colors` {#arg-terminal-colors}

- **Tipo:** booleano, se pasa como `--terminal-colors=true` o `--terminal-colors=false`
- **Valor predeterminado:** detección de las capacidades de la terminal
- **Entorno:** `TERMINAL_COLORS`

Controla la salida con colores ANSI.

## `--language` {#arg-language}

- **Tipo:** cadena

Sustituye el idioma del sistema que se usa en los mensajes del daemon.

## `--sora` {#arg-sora}

- **Tipo:** indicador
- **Entorno:** `IROHA_SORA_PROFILE`

Habilita el perfil SORA Nexus que usan SoraFS, el protocolo de enlace de SoraNet y el consenso de varios carriles. Se conserva la topología de SORA Nexus que configures de forma explícita. El lanzador de Taira siempre se invoca con esta opción.

## Ajustes manuales de FastPQ {#fastpq-overrides}

`--fastpq-execution-mode <MODE>` y `--fastpq-poseidon-mode <MODE>` solo aceptan `cpu` o `gpu`. Las demás opciones sustituyen etiquetas de telemetría:

- `--fastpq-device-class <LABEL>`
- `--fastpq-chip-family <LABEL>`
- `--fastpq-gpu-kind <LABEL>`

Por ejemplo:

```shell
iroha3d --fastpq-execution-mode gpu \
  --fastpq-poseidon-mode cpu \
  --fastpq-device-class apple-m4 \
  --fastpq-chip-family m4 \
  --fastpq-gpu-kind integrated
```

## Exportaciones y ensayos sin conexión {#offline-exports-and-rehearsals}

Estas opciones están pensadas para los operadores de red y los auditores. Ninguna de ellas inicia el nodo. Salvo donde la tabla indique otra cosa, se ejecutan con `--check-replay`, que trabaja sobre una copia del almacén de un nodo detenido.

| Opción | Resultado |
| --- | --- |
| `--export-taira-history` | el índice de reproducción de Taira y los bloques originales, en un directorio privado nuevo |
| `--attest-runtime-floor <HEIGHT>` | una declaración firmada sobre un punto de control conservado; es una acción independiente y no se puede ejecutar con `--check-replay` |
| `--rehearse-sorafs-repair`, `--repair-execution-time-ms` | ejecuta una transacción firmada de reparación de SoraFS sobre el estado temporal |
| `--rehearse-taira-activation`, `--rehearse-taira-sponsor-stage`, `--rehearse-taira-keyed-state` | ejecuta cambios programados de Taira sobre el estado temporal con claves desechables |
| `--recover-stock-row`, `--stock-row-output` | la prueba pública de una sesión de Stock |
| `--runtime-addition-review-request`, `--runtime-addition-review-output` | un paquete de inspección para una actualización de las autoridades de SoraFS |
| `--world-payout-export-request`, `--world-payout-export-output` | un registro de comisión existente con las pruebas de estado y de finalidad que lo respaldan |
| `--ironwood-context-export-request`, `--ironwood-context-export-output` | los registros de estado originales de Ironwood, solo para el operador |
| `--fee-evidence-anchor-range`, `--fee-evidence-anchor`, `--fee-evidence-anchor-sha256`, `--fee-evidence-output` | un ancla de confianza o una prueba creada a partir de registros de comisión certificados |
| `--require-genesis-inrou-deployment-authority <ACCOUNT_ID>` | con `--check-config`, comprueba que la cuenta puede desplegar servicios de SoraCloud después del génesis |

Un ensayo descarta sus cambios. No firma ningún bloque ni publica nada.

## Ayuda generada {#generated-help}

Esta es la ayuda completa de la compilación fijada de `iroha3d`:

::: details `iroha3d --help`

<!--@include: @/snippets/iroha3d-help.md-->

:::

Para ver la ayuda de tu propia copia de trabajo, ejecuta:

```shell
iroha3d --help
```
