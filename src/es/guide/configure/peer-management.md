---
translation_locale: es
translation_source: /guide/configure/peer-management.md
translation_source_hash: 1ada0b0b694c8d15c568ed8e11af01b576f586fcdd452e344f16f05764a73c22
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Gestión de nodos {#peer-management}

Un nodo par es una instancia de `iroha3d` en ejecución, identificada por su clave pública. Algunos nodos son validadores: proponen bloques y votan. Los demás son observadores: siguen la cadena y atienden consultas. En esta página se explica cómo elegir los validadores de una red nueva, añadir observadores y registrar o eliminar nodos.

## Quién puede votar {#who-can-vote}

| Modo de consenso | Primeros validadores | Cómo cambian los validadores |
| -------------- | ------------------------- | ---------------------------------------------------------------------------------- |
| `permissioned` | Indicados en el génesis firmado | No cambian. Para usar otros validadores, crea una red nueva |
| `npos` | Indicados en el génesis firmado | Una elección al final de cada época elige entre los candidatos registrados con stake |

En ambos modos, el grupo de validadores tiene exactamente `3f + 1` miembros, de 4 a 31, y sigue disponible mientras fallen `f` de ellos como máximo. Cada validador tiene un voto.

Registrar un nodo en la cadena nunca le da un voto por sí solo.

## Crear los primeros validadores {#create-the-first-validators}

Cada operador crea las claves en su propio equipo. Las claves privadas nunca salen de él.

<FlowScene name="networkCreation">

1. Cada host de validador crea sus propias claves.
2. Los hosts envían solo valores públicos a quien crea la red.
3. Quien crea la red comprueba todas las pruebas de posesión y firma el génesis.
4. Los mismos archivos firmados llegan a todos los hosts.
5. Cada host comprueba su configuración y se inicia. Los validadores se conectan y confirman bloques.

</FlowScene>

1. En cada host de validador, crea el directorio del nodo. Usa la dirección a la que pueden llegar los demás validadores:

   ```bash
   kagami node init --dir ./node --public-address 203.0.113.7:1337
   ```

2. Cada operador envía la línea `validator:` que se muestra a la persona que crea la red. La línea solo contiene valores públicos: la clave pública, la dirección y una prueba de posesión, que prueba que el operador tiene la clave privada.

3. Quien crea la red ejecuta un único comando con todas las líneas:

   ```bash
   kagami network create --out-dir ./network \
     --validator "$VALIDATOR_A" --validator "$VALIDATOR_B" \
     --validator "$VALIDATOR_C" --validator "$VALIDATOR_D"
   ```

   Kagami verifica cada prueba, comprueba el tamaño del grupo y firma el génesis con una clave nueva.

4. Copia `network.toml`, `genesis.signed.nrt`, `genesis.expected_hash` y `nexus-amx-context.v1.bin` de `./network` al directorio de cada nodo. Mantén privado `./network/secrets/`.

5. En cada host, comprueba la configuración e inicia el nodo:

   ```bash
   iroha3d --config node/config.toml --check-config
   iroha3d --config node/config.toml --sumeragi-assert-fresh-key
   ```

::: warning

Usa `--sumeragi-assert-fresh-key` solo en el primer inicio de una red nueva. Esta opción afirma que la clave del validador nunca ha firmado nada. No la uses nunca después de que un validador pierda sus datos: el validador podría firmar dos votos en conflicto.

:::

Para validadores que usan claves poscuánticas ML-DSA-65, pasa `--validator-algorithm ml-dsa` a `kagami node init` en cada host. Todos los validadores deben usar el mismo algoritmo.

## Añadir un observador {#add-an-observer}

Puedes añadir un observador a una red en funcionamiento en cualquier momento. No necesita registro en la cadena. Los cuatro archivos que necesita contienen solo valores públicos.

En una red `permissioned`, los validadores también deben confiar en el observador: añádelo a su lista `trusted_peers` y reinicia un validador. Una red `npos` acepta a cualquier observador.

En estos ejemplos, `./network` es el directorio de salida de `kagami network create`, y `203.0.113.9` es la dirección del host nuevo. Anota primero el estado de la red para poder compararlo después:

```bash
curl -fsS -H 'Accept: application/json' http://203.0.113.7:8080/status |
  jq '{blocks, peers}'
```

`peers` cuenta los nodos que están conectados a este validador, sin incluir el propio validador. En una red de cuatro validadores, es `3`.

### En hardware físico {#on-bare-metal}

1. Crea el directorio del nodo en el host nuevo y copia en él los archivos de red:

   ```bash
   kagami node init --dir ./observer --public-address 203.0.113.9:1337
   cp ./network/network.toml ./network/genesis.signed.nrt \
     ./network/genesis.expected_hash ./network/nexus-amx-context.v1.bin \
     ./observer/
   ```

2. Define el rol:

   ```bash
   printf '\n[sumeragi]\nrole = "observer"\n' >> ./observer/config.toml
   ```

3. En una red `permissioned`, [haz que los validadores lo acepten](#let-the-validators-accept-it).

4. Comprueba la configuración e inicia el nodo:

   ```bash
   iroha3d --config ./observer/config.toml --check-config
   iroha3d --config ./observer/config.toml
   ```

### Con una imagen de Docker {#with-a-docker-image}

1. Crea el directorio como en los pasos anteriores, pero haz que Torii escuche en todas las interfaces del contenedor:

   ```bash
   kagami node init --dir ./observer --public-address 203.0.113.9:1337 \
     --api-address 0.0.0.0:8080
   ```

   Después, copia los archivos de red, define el rol y haz que los validadores acepten el observador de la misma manera.

2. Inicia un contenedor. La imagen debe tener la misma versión de Iroha que la red:

   ```bash
   export IMAGE='hyperledger/iroha@sha256:<DIGEST>'

   docker run --detach --name iroha-observer \
     --restart unless-stopped \
     --user "$(id -u):$(id -g)" \
     --volume "$PWD/observer:/var/lib/iroha/node" \
     --publish 1337:1337 --publish 127.0.0.1:8080:8080 \
     --entrypoint iroha3d \
     "$IMAGE" --config /var/lib/iroha/node/config.toml
   ```

   `--user` ejecuta el nodo como propietario del directorio. `iroha3d` rechaza las claves privadas que pertenecen a otro usuario. El observador guarda su cadena en el directorio montado, así que puedes sustituir el contenedor sin perderla.

3. Lee el registro:

   ```bash
   docker logs --follow iroha-observer
   ```

### Hacer que los validadores lo acepten {#let-the-validators-accept-it}

Este paso solo es necesario en una red `permissioned`. `kagami node init` mostró una línea `validator:` para el observador. La parte anterior a `=` es su clave pública y su dirección. Añade esta parte a la lista de `network.toml` en cada validador:

```toml
trusted_peers = [
  # Keep the lines of the validators, and add the observer:
  "ea0130…@203.0.113.9:1337",
]
```

Después, reinicia un validador y espera hasta que tenga la misma altura que los demás. Ese validador transmite su confianza en el observador a los demás, así que estos lo aceptan sin reiniciarse. Solo guardan esto en memoria, así que cambia el archivo en todos ellos. Lo leerán en su próximo reinicio.

No añadas la prueba de posesión del observador a `trusted_peers_pop`. Esa lista solo indica validadores. Un nodo de confianza sin una prueba se trata como observador.

Si los validadores no confían en el observador, sus registros muestran `Dropping untrusted observer in permissioned network`, y `/readyz` del observador responde `503`.

### Comprobar que se ha sincronizado {#check-that-it-has-caught-up}

El observador descarga y ejecuta la cadena desde el génesis. Compara su altura con la de un validador:

```bash
curl -fsS http://203.0.113.7:8080/status/blocks; echo
curl -fsS http://127.0.0.1:8080/status/blocks; echo
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
```

Se ha sincronizado cuando ambas alturas son iguales y `/readyz` responde `Ready`. No le envíes tráfico de aplicaciones antes de ese momento. En una red inactiva, envía una transacción y comprueba que ambas alturas aumentan.

Después, compara la red con el estado anterior:

| | Antes | Con el observador | Después de eliminarlo |
| --- | --- | --- | --- |
| Validadores | 4 | 4 | 4 |
| Observadores | 0 | 1 | 0 |
| `peers` en un validador | 3 | 4 | 3 |
| Votos necesarios para un bloque | 3 | 3 | 3 |

Un observador no aumenta ni reduce la tolerancia a fallos de la red. En su propio `/status`, un observador que no está registrado en la cadena siempre muestra `0` en `peers`.

Para limitar qué nodos pueden conectarse a un nodo, establece `network.allowlist_only = true` e incluye sus claves públicas en `network.allow_keys`. `network.deny_keys` bloquea nodos concretos.

### Eliminar el observador {#remove-the-observer}

Deja de enviarle tráfico y después detén el proceso o el contenedor:

```bash
docker stop iroha-observer
docker rm iroha-observer
```

No cambia nada en la cadena, porque el observador nunca se registró. Conserva su directorio si quieres volver a iniciarlo más adelante. De lo contrario, elimina el directorio, porque contiene claves privadas. Quita también la línea del observador de `trusted_peers` en los validadores.

## Cuántos nodos puedes añadir o eliminar {#how-many-nodes-you-can-add-or-remove}

| Nodos | Añadir | Eliminar o detener |
| --- | --- | --- |
| Observadores | Cualquier número. Cada uno descarga la cadena completa, así que añádelos uno tras otro | Cualquier número, en cualquier momento |
| Validadores en una red `permissioned` | Ninguno. El génesis fija el grupo | Detén como máximo `f` al mismo tiempo. Si hay más fuera de servicio, la red se detiene hasta que vuelvan |
| Candidatos en una red `npos` | Cualquier número. Solo una elección les da un voto | No mientras el candidato sea validador. Primero debe [salir](/es/blockchain/staking.md) |

Con `n = 3f + 1` validadores, un bloque necesita `2f + 1` votos:

| Validadores | Pueden estar fuera de servicio (`f`) | Votos necesarios |
| --- | --- | --- |
| 4 | 1 | 3 |
| 7 | 2 | 5 |
| 10 | 3 | 7 |
| 31 | 10 | 21 |

Para el mantenimiento, reinicia un solo validador a la vez. Espera hasta que su altura coincida con la de los demás antes de detener el siguiente.

## Qué pueden y qué no pueden hacer las herramientas de despliegue {#what-deployment-tools-can-and-cannot-do}

Kagami, Docker Compose y Kubernetes crean archivos e inician procesos. No deciden quién vota:

| Tarea | Herramienta de despliegue | En la cadena |
| --- | --- | --- |
| Crear las claves, la configuración y el génesis de una red nueva | Sí | — |
| Iniciar, detener o mover un nodo | Sí | — |
| Añadir un observador | Sí | — |
| Registrar un candidato | — | `ledger peer register` |
| Dar un voto a un candidato | — | Una elección `npos` |
| Sustituir un validador en una red `permissioned` | Crear una red nueva | — |

Si vuelves a ejecutar un generador con un número mayor de nodos, obtienes otra red con otro génesis. No amplía la red en funcionamiento.

## Registrar nodos {#registering-peers}

Una red NPoS acepta nuevos candidatos a validador. Primero, la clave del candidato debe registrarse en la cadena; después, su operador debe registrarse como validador y depositar en stake. La siguiente elección puede seleccionarlo.

### 1. Conceder los permisos al usuario {#_1-grant-the-user-permissions}

La cuenta que registra el nodo debe tener el `Permission` adecuado.

::: info

El ejecutor predeterminado usa el token de permiso `CanManagePeers` para registrar y dar de baja nodos. Acepta concesiones de este permiso solo en el génesis, así que decide qué cuenta administra los nodos antes de crear la red.

:::

Los permisos y los roles se tratan con más detalle en un [capítulo aparte](/es/blockchain/permissions.md).

### 2. Configurar un nodo {#_2-set-up-a-peer}

Prepara el nodo nuevo como se describe en [Añadir un observador](#add-an-observer), pero deja `role` en su valor predeterminado, `validator`. El nodo sigue la cadena sin votar hasta que una elección lo selecciona. Espera hasta que [se haya sincronizado](#check-that-it-has-caught-up) antes de registrarlo.

### 3. Enviar la instrucción {#_3-submit-the-instruction}

Registra la clave pública junto con su prueba de posesión:

```bash
iroha --config client.toml --fee-payer authority \
  ledger peer register --key "$PEER_PUBLIC_KEY" --pop "$PEER_POP_HEX"
```

`kagami node init` muestra ambos valores como `public_key` y `pop_hex`. La clave debe usar BLS-normal o ML-DSA-65.

::: tip

Enviar una instrucción de registro de un nodo **no** crea (ni puede crear) un _nuevo proceso de nodo_.

:::

Consulta la lista de nodos registrados con:

```bash
iroha --config client.toml ledger peer list all
```

## Anular el registro de nodos {#unregistering-peers}

```bash
iroha --config client.toml --fee-payer authority \
  ledger peer unregister --key "$PEER_PUBLIC_KEY"
```

La red rechaza esta instrucción mientras el nodo sea un validador actual o esté vinculado a una cuenta de validador con stake. Un validador NPoS debe salir primero y esperar a su altura de desactivación.

Anular el registro de un nodo inhabilita su clave de consenso, pero no detiene el proceso. Para cortar también la conexión, añade la clave a `network.deny_keys` en los demás nodos y reinícialos.

Si un validador se comporta de forma indebida en una red con permisos, no puedes expulsarlo por votación. La red sigue funcionando mientras haya como máximo `f` validadores defectuosos. Si necesitas sustituirlo, crea una red nueva sin ese validador.
