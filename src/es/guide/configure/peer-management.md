---
translation_locale: es
translation_source: /guide/configure/peer-management.md
translation_source_hash: 3d60b79c64b37fa9ea7ef5697e739de90ecce967c0950befdf6328597a5eff00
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

Un observador no necesita registro ni voto:

1. Ejecuta `kagami node init` en el host nuevo.
2. Copia los mismos cuatro archivos de red en el directorio de su nodo.
3. Define el rol en su `config.toml`:

   ```toml
   [sumeragi]
   role = "observer"
   ```

4. Inícialo con `iroha3d --config node/config.toml`.

No añadas la prueba de posesión del observador a `trusted_peers_pop`. Esa lista solo indica validadores. Un nodo de confianza sin una prueba se trata como observador.

Para limitar qué nodos pueden conectarse a un nodo, establece `network.allowlist_only = true` e incluye sus claves públicas en `network.allow_keys`. `network.deny_keys` bloquea nodos concretos.

## Registrar nodos {#registering-peers}

Una red NPoS acepta nuevos candidatos a validador. Primero, la clave del candidato debe registrarse en la cadena; después, su operador debe registrarse como validador y depositar en stake. La siguiente elección puede seleccionarlo.

### 1. Conceder los permisos al usuario {#_1-grant-the-user-permissions}

La cuenta que registra el nodo debe tener el `Permission` adecuado.

::: info

El ejecutor predeterminado usa el token de permiso `CanManagePeers` para registrar y dar de baja nodos. Acepta concesiones de este permiso solo en el génesis, así que decide qué cuenta administra los nodos antes de crear la red.

:::

Los permisos y los roles se tratan con más detalle en un [capítulo aparte](/es/blockchain/permissions.md).

### 2. Configurar un nodo {#_2-set-up-a-peer}

Prepara el nodo nuevo como se describe en [Añadir un observador](#add-an-observer), pero deja `role` en su valor predeterminado, `validator`. El nodo sigue la cadena sin votar hasta que una elección lo selecciona.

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
