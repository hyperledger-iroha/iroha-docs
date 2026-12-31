---
translation_locale: es
translation_source: /reference/binaries.md
translation_source_hash: 00737652bc38ddfa0cf54ac82f8341dbef31d910c6f03908aea70e1930bc8606
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Trabajar con los binarios de Iroha {#working-with-iroha-binaries}

En esta página se explica qué hace cada programa de Iroha y cómo compilarlo y ejecutarlo.

El trabajo de un operador de Iroha 3 gira en torno a cuatro binarios principales:

- [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/irohad) para ejecutar el daemon de un nodo
- `iroha3d_taira` como lanzador canónico de validadores de Taira
- [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli) para la CLI y los comandos de operador
- [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami) para claves, génesis, redes locales y perfiles

El repositorio también contiene herramientas para tareas específicas:

| Binario | Propósito |
| --------------- | ----------------------------------------------------------------------------------- |
| `musubi` | Gestionar [paquetes de Kotodama](/es/guide/tutorials/musubi.md) |
| `koto` | Compilar y probar contratos de Kotodama, y ofrecer compatibilidad del lenguaje en editores |
| `iroha_monitor` | Observar varios nodos desde una terminal |
| `izanami` | Ejecutar [pruebas de caos](/es/guide/advanced/chaos-testing.md) en una red de nodos de prueba |

## Compilar desde el código fuente {#build-from-source}

Desde la raíz del espacio de trabajo original:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

Los binarios de versión quedan entonces disponibles en `target/release/`.

Compila `kagami` e `iroha3d` desde la misma copia de trabajo. `kagami localnet up` ejecuta el binario `iroha3d` que está junto a él y rechaza uno de un código fuente distinto.

Para examinar los comandos disponibles:

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

## Ejecutar directamente desde el repositorio {#run-directly-from-the-repository}

Si no quieres instalar nada de forma global, usa `cargo run`:

```bash
cargo run --locked --release -p irohad --bin iroha3d -- --help
cargo run --locked --release -p irohad --bin iroha3d_taira -- --help
cargo run --locked --release -p iroha_cli --bin iroha -- --help
cargo run --locked --release -p iroha_kagami --bin kagami -- --help
```

## Imagen de Docker {#docker-image}

El espacio de trabajo original usa `kagami localnet generate` y `kagami docker` para generar archivos de Docker Compose que corresponden al código de la copia de trabajo. La imagen debe compilarse desde la misma revisión de Git que Kagami. Compila una con una etiqueta local:

```bash
docker build -t hyperledger/iroha:dev .
```

Ejecuta la CLI en un contenedor:

```bash
docker run -t hyperledger/iroha:dev iroha --help
```

Ejecuta Kagami en un contenedor:

```bash
docker run -t hyperledger/iroha:dev kagami --help
```

Para iniciar los nodos, genera primero una red local y un archivo de Compose:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

Los archivos de `./localnet` contienen claves privadas. El ID de usuario que ejecuta el daemon en el contenedor debe ser propietario de los directorios de los nodos. En Linux, `scripts/check_docker_compose.sh --prepare <DIRECTORY> <IMAGE>` prepara un proyecto con los propietarios correctos.

Sigue la guía [Lanzar Iroha 3](/es/get-started/launch-iroha.md#docker-kit) para compilar y ejecutar cuatro validadores en Docker con binarios de la misma revisión.

Si no necesitas contenedores, `kagami localnet up` inicia y administra directamente una red de cuatro validadores.

## ¿Qué binario debo usar? {#which-binary-should-i-use}

- Usa `iroha3d` cuando inicies u operes nodos fuera de la versión publicada para los validadores de la red pública Taira.
- Usa `iroha3d_taira --sora` solo para un despliegue canónico de validador de Taira; impone el perfil de cadena, almacenamiento y firmante del entorno de ejecución de Taira. Solo funciona en sistemas Unix.
- Usa `iroha` cuando necesites consultar el libro mayor, enviar transacciones o examinar los endpoints de operador.
- Usa `kagami` cuando necesites claves, manifiestos de génesis, paquetes de perfiles o recursos para una red local.
