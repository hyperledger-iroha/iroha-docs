---
translation_locale: es
translation_source: /get-started/launch-iroha.md
translation_source_hash: 0ac43e5e6c5f024f01680df00fcb72feaca3137fef1f0e74b4a5106e226bf0df
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+codex+reviewed-supplemental-naming-link
---

# Iniciar Iroha 3 {#launch-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/es/reference/binaries.md)

En esta página se inicia en tu equipo una red desechable de Iroha 3 con cuatro validadores. Al final tendrás un libro mayor en funcionamiento, una cuenta de cliente con fondos y una configuración de cliente que pueden usar todos los demás tutoriales de este sitio.

Necesitas tener en tu `PATH` los binarios de [Instalar Iroha 3](/es/get-started/install-iroha.md). Ejecuta los comandos desde la raíz de la copia de trabajo de Iroha.

Hay tres maneras de ejecutar la red:

| Manera | Elígela cuando |
| --- | --- |
| [Paquete generado](#_1-generate-a-local-multi-peer-network) | quieres puertos fijos, configuraciones legibles y scripts que controlas tú |
| [Red administrada](#managed-network) | quieres una red con un solo comando y no te importa dónde se guardan sus archivos |
| [Kit de Docker](#docker-kit) | quieres una descarga probada para una VM Linux que también comprueba la recuperación después de que se detiene un validador |

Las demás páginas usan el paquete generado, porque sus rutas y puertos son predecibles.

## 1. Generar una red local con varios nodos {#_1-generate-a-local-multi-peer-network}

Genera las configuraciones y el génesis para cuatro validadores:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

El número de nodos debe ser 4, 7, 10 u otro valor `3f + 1` hasta 31. El directorio de salida debe ser nuevo o estar vacío. Contiene:

| Ruta | Contenido |
| --- | --- |
| `client.toml` | la cuenta de cliente con fondos; paga las comisiones en XOR (`xor#universal`), puede registrar cuentas y puede desplegar contratos |
| `peer0.toml` a `peer3.toml` | configuraciones de los validadores |
| `nodes/peerN/secrets/`, `nodes/peerN/state/` | las claves privadas y el libro mayor almacenado de cada validador |
| `genesis.json`, `genesis.signed.nrt` | el manifiesto de génesis y el bloque génesis firmado |
| `genesis.expected_hash` | el ID de red que deben tener los clientes y los nodos |
| `runtime/operator-signer.key` | la clave para los diagnósticos exclusivos del operador |
| `start.sh`, `stop.sh` | scripts que inician y detienen los validadores |

::: warning
El directorio contiene claves privadas. Mantenlo fuera del control de versiones y no reutilices estas claves en otra red.
:::

Para una prueba rápida local sin contenedores, inicia directamente los nodos generados:

```bash
bash ./localnet/start.sh
```

El script usa el `iroha3d` que se compiló junto con Kagami. Define `IROHAD_BIN` para usar otro binario. Cada validador escribe su registro en `./localnet/peerN.log`.

La red generada de forma predeterminada expone:

- los puertos P2P de los nodos, de `1337` a `1340`
- los puertos HTTP de Torii, de `8080` a `8083`
- una configuración de cliente lista para usar en `./localnet/client.toml`

## 2. Verificar que la red está en marcha {#_2-verify-that-the-network-is-up}

Comprueba el endpoint de estado del primer nodo:

```bash
curl -fsS -H 'Accept: application/json' http://127.0.0.1:8080/status
```

`blocks` es la altura del libro mayor, `peers` cuenta los nodos conectados y `queue_size` cuenta las transacciones en espera. Los validadores no crean bloques vacíos, así que es normal que la altura no cambie en una red inactiva.

```bash
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
```

Espera a que aparezca `Ready` antes de enviar una transacción. [Solución de problemas →](/es/help/overview.md)

Para leer solo la altura del libro mayor, usa:

```bash
curl -fsS http://127.0.0.1:8080/status/blocks
```

Puedes dirigir la CLI de inmediato a la configuración de cliente incluida:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

Una red nueva ya contiene el dominio `universal.universal`. Envía una transacción para confirmar que los validadores llegan a un acuerdo sobre un bloque nuevo:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

El comando espera hasta que la transacción se aplica y después muestra su recibo.

::: tip
Deja la red en marcha para el tutorial de la CLI. Detenla cuando termines.

[Operar Iroha 3 con la CLI](/es/get-started/operate-iroha-via-cli.md)
:::

## Otras formas de ejecutar Iroha {#other-options}

### Red administrada {#managed-network}

`kagami localnet up` crea las claves y el génesis, inicia cuatro validadores y termina cuando los cuatro han confirmado una transacción de prueba:

```bash
kagami localnet up
kagami localnet status
```

La salida incluye los valores `account` y `client config` de la red. Pasa esa ruta al cliente `iroha`:

```bash
iroha --config '<client config path>' ledger domain list
```

`kagami context show` vuelve a mostrar la misma ruta más adelante. Los archivos se guardan en un directorio privado fuera de tu proyecto, con un almacén por cada repositorio de Git o espacio de trabajo de Musubi. `down` detiene los validadores y conserva el libro mayor, de modo que el siguiente `up` continúa donde lo dejaste. `kagami localnet reset local` retira ese libro mayor, y `kagami localnet logs --peer 0 --follow` muestra el registro de un validador.

Añade `--with-storage` al crear una red que también necesite almacenamiento local y un registro de paquetes, por ejemplo `kagami localnet up registry --with-storage`.

### Docker Compose {#docker-compose}

En Linux con Compose v2, un script auxiliar usa la imagen publicada para preparar un proyecto independiente de cuatro validadores:

```bash
docker pull hyperledger/iroha:dev
bash scripts/check_docker_compose.sh --prepare "$HOME/iroha-compose" hyperledger/iroha:dev
cd "$HOME/iroha-compose"
docker compose up --no-build --pull never --wait --wait-timeout 180
```

La configuración del cliente es `$HOME/iroha-compose/localnet/client.toml` y los puertos son los mismos que antes. Si la red nativa está en ejecución, detenla primero.

Para escribir un archivo de Compose para un paquete que ya generaste, usa `kagami docker` con una imagen de la misma revisión de Iroha:

```bash
kagami docker \
  --peers 4 \
  --config-dir ./localnet \
  --image hyperledger/iroha:dev \
  --out-file ./docker-compose.yml
```

Los contenedores montan `localnet/nodes/`, así que el usuario del contenedor debe ser el propietario de esos archivos. El script auxiliar lo configura por ti; con el comando manual debes hacerlo tú.

### Kit de Docker con cuatro validadores {#docker-kit}

Ejecute cuatro validadores de Iroha 3 en una máquina virtual (VM) Linux para probar una integración privada. Enviará una transacción firmada, detendrá un validador y comprobará que los otros tres confirmen una segunda transacción. Así se crea un registro independiente con acceso restringido, no un espacio de datos. Un espacio de datos siempre está vinculado a SORA Nexus y se aprovisiona allí por separado.

#### Preparar la VM {#prepare-the-vm}

Utilice Linux x86_64 con Docker Engine, Buildx, Compose v2, Python 3.8 o posterior y `unzip`. Su cuenta necesita acceso a Docker. La primera compilación requiere acceso HTTPS saliente a GitHub, Docker Hub, los servidores de réplica de paquetes de Debian y crates.io.

Compilamos y probamos el kit en una VM con seis vCPU y 32 GiB de RAM, utilizando unas pocas transacciones sintéticas. Dimensione el almacenamiento según la carga de trabajo y el plazo de conservación de los datos. Use una copia del kit por cada instancia de Docker Engine y deje libres los puertos 18080–18083 de la interfaz de loopback.

[Descargue el kit de cuatro validadores](/downloads/iroha-trade-poc.zip). Incluye el programa de inicio, una lista de dependencias con versiones fijadas y dos parches. El kit compila su validador y su cliente a partir de la revisión `dc7fdbcbbe0d0d86977bf16f8b4e0af0225acccb` de Iroha, y cada validador ejecuta el demonio `irohad` de esa revisión. Esta compilación es independiente de la revisión `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76`, que documentan la [referencia de `iroha3d`](/es/reference/iroha3d-cli.md) y el resto de este sitio. Desde el directorio que contiene la descarga, verifíquela y descomprímala.

```sh
echo '0fe5b372afa026073a0fc0d09b26f8bcc24c86c034da6e018d7c726d37aa3b35  iroha-trade-poc.zip' | sha256sum --check
unzip iroha-trade-poc.zip
cd iroha-trade-poc
```

#### Iniciar y verificar los cuatro validadores {#start-and-verify-all-four-validators}

```sh
python3 poc.py up
python3 poc.py verify
```

En el primer arranque se compila la imagen y se generan el identificador de la cadena, las claves y el bloque génesis firmado en la VM. Cada validador tiene su propio volumen persistente. La verificación firma una transacción de prueba y espera a que los cuatro validadores indiquen que tienen tres pares conectados y que el hash del nuevo bloque es idéntico. El bloque génesis incluye cuentas de ejemplo. Use datos sintéticos y mantenga las APIs en la interfaz de loopback.

Para consultar el estado del primer validador desde la VM, solicite explícitamente el formato JSON.

```sh
curl -fsS -H 'Accept: application/json' http://127.0.0.1:18080/status
```

#### Probar el fallo de un validador {#test-a-validator-failure}

```sh
python3 poc.py failover
```

La prueba detiene un validador, envía una nueva transacción y comprueba el hash del bloque confirmado en los tres validadores que siguen activos. A continuación, reinicia el cuarto y espera a que alcance el mismo bloque. Si falla la VM, se detienen los cuatro validadores. Para probar la pérdida de un servidor físico, instale un validador en cada uno de cuatro servidores independientes.

#### Detener y reanudar {#stop-and-resume}

```sh
python3 poc.py down
python3 poc.py up
```

Ejecute ambos comandos desde el mismo directorio en el que descomprimió el kit. Conserve juntos el directorio `state/` y los cuatro volúmenes de Docker para que los validadores puedan volver a abrir el mismo registro tras el reinicio. Si el arranque se bloquea, ejecute `python3 poc.py logs` en ese directorio.

### Perfil de SORA Nexus {#_3-nexus-profile}

Una red local creada con `kagami localnet` es una red de desarrollo sencilla. Para probar el comportamiento de SORA Nexus, como sus carriles y sus validadores de prueba de participación, genera en su lugar un paquete de SORA Nexus:

```bash
kagami sora-network generate --profile nexus --peers 4 --out-dir ./nexus
```

Usa los mismos nombres de archivo que el paquete anterior, así que `./nexus/client.toml` es su configuración de cliente. También usa los mismos puertos predeterminados. Detén primero la otra red o elige otros puertos con `--base-api-port` y `--base-p2p-port`.

`defaults/nexus/config.toml`, en el árbol de código fuente, es un ejemplo para operadores. Hace referencia a archivos de claves y a un hash de génesis que debes proporcionar, así que no se inicia por sí solo. Para preparar un nodo de una red SORA Nexus existente, usa `kagami wizard`; consulta [Conectarse a los espacios de datos de SORA Nexus](/es/get-started/sora-nexus-dataspaces.md).

## Detener la red local {#_4-stop-the-local-network}

Para una red local generada sin contenedores:

```bash
bash ./localnet/stop.sh
```

Para el proyecto de Compose:

```bash
cd "$HOME/iroha-compose"
docker compose down
```

Ambos conservan el libro mayor. Vuelve a iniciar la red con el mismo comando que antes. Para empezar con un libro mayor vacío, elimina el directorio y genera uno nuevo.

**Red administrada**

```bash
kagami localnet down
```

## Probar el acceso público a la API {#try-the-public-endpoint}

Una aplicación puede leer el espacio de datos universal de SORA Nexus en Taira sin ejecutar una VM para el registro. Desde una estación de trabajo con `curl` y `jq`, pruebe esta solicitud de solo lectura en la red de pruebas.

```sh
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

La respuesta indica cuántos pares están conectados al nodo consultado, cuántos bloques se han confirmado y cuántas transacciones se han aprobado o permanecen en cola. Para planificar el despliegue, consulte [Despliegue de la red](/es/guide/best-practices/network-deployment.md).
