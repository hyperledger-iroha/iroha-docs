---
translation_locale: es
translation_source: /guide/configure/keys-for-network-deployment.md
translation_source_hash: d92050e0023cd96d0f477afdef35bbfa854482e3e9f135011918de8c3d57a261
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Claves para el despliegue de la red {#keys-for-network-deployment}

[`iroha` · `iroha3d` · `kagami`](/es/reference/binaries.md)

Cada red necesita material de claves distinto para los clientes, los validadores, las conexiones entre nodos y la firma del génesis. En esta página se enumeran las claves, dónde reside cada una y cómo crearlas.

## Dónde se usan las claves {#where-keys-are-used}

| Clave | Algoritmo | Ubicación de la clave privada | Ubicación de la clave pública |
| --------------------- | --------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------- |
| Identidad del validador | BLS-normal o ML-DSA-65 | `<data_dir>/secrets/validator.key` | `public_key` en el archivo del nodo y `trusted_peers` en `network.toml` |
| Identidad de transporte | Ed25519 | `<data_dir>/secrets/transport.key` | Se deriva de la clave privada |
| Identidad de streaming | Ed25519 | `<data_dir>/secrets/streaming.key` | Se deriva de la clave privada |
| Clave de firma del génesis | ML-DSA-65 o Ed25519 | `secrets/genesis.private_key` de la red creada | `[genesis].public_key` en `network.toml` |
| Clave de la cuenta del cliente | Cualquier algoritmo que permita la red | `private_key_file` o `private_key` en `client.toml` | `[account].public_key` y la cuenta registrada en la cadena |

Un archivo de nodo no contiene claves privadas. `iroha3d` acepta un archivo de clave solo si es un archivo normal con un único enlace y solo puede leerlo su propietario. En el primer inicio crea la clave de transporte o de streaming que falte. Nunca crea ni sustituye `validator.key`.

Cada validador tiene además una prueba de posesión en `trusted_peers_pop`. Esta prueba que el operador tiene la clave privada del validador. Ambos modos de consenso necesitan una por cada validador:

```toml
trusted_peers = ["ea0130...@203.0.113.7:1337"]
trusted_peers_pop = [
  { public_key = "ea0130...", pop_hex = "..." },
]
```

Un nodo de confianza sin una prueba es un observador. Si la lista está vacía, no hay validadores.

## Redes locales {#local-networks}

Para despliegues locales o de prueba, deja que Kagami genere todos estos archivos juntos:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

## Redes en equipos separados {#networks-on-separate-machines}

Crea las claves de cada validador en el equipo que las va a usar. En cada host:

```bash
kagami node init --dir ./node --public-address 203.0.113.7:1337
```

Esto escribe las tres claves del nodo en `./node/secrets/` y un `./node/config.toml` inicial. Se niega a sustituir claves existentes. Las últimas líneas de la salida incluyen una línea `validator:` que solo contiene valores públicos. Envía esa línea a la persona que crea la red, que después ejecuta:

```bash
kagami network create --out-dir ./network \
  --validator "$VALIDATOR_A" --validator "$VALIDATOR_B" \
  --validator "$VALIDATOR_C" --validator "$VALIDATOR_D"
```

Este comando crea en `./network/secrets/` la clave de firma del génesis y una clave de la cuenta del operador. Nunca distribuyas ese directorio. Los archivos que necesitan todos los nodos no contienen claves privadas. Consulta [Gestión de nodos](/es/guide/configure/peer-management.md#create-the-first-validators) para ver el procedimiento completo, incluido el primer inicio.

Para preparar un observador para la red SORA Nexus existente, usa el flujo guiado:

```bash
kagami wizard
```

## Generar pares de claves individuales {#generate-individual-key-pairs}

Usa `kagami keys` para generar material de claves independiente:

```bash
kagami keys --algorithm ed25519 \
  --out-dir ./client-key
```

Sin `--algorithm`, el comando crea una clave ML-DSA-65.

Para el material de un validador, incluye una prueba de posesión. `--pop` funciona con `bls_normal` y `ml-dsa`:

```bash
kagami keys --algorithm bls_normal --pop \
  --out-dir ./validator-key
```

Usa `--seed-hex` solo con un secreto hexadecimal exacto de 32 bytes para obtener datos de prueba reproducibles en desarrollo. En un despliegue de producción, omítelo para que Kagami use la aleatoriedad del sistema operativo, y traslada después la exportación sin cifrar de la clave privada al perímetro de custodia aprobado. El comando nunca muestra claves privadas.

## Coherencia entre nodos {#peer-consistency}

Todos los validadores deben coincidir en el mismo génesis firmado, las claves públicas de los nodos de confianza y las pruebas de posesión de los validadores. Para garantizarlo, entrega a todos los nodos el mismo `network.toml`. Una sola clave de nodo que falte o no coincida puede impedir que la red se inicie o alcance el consenso.

Una red necesita al menos cuatro validadores, y el número debe ser `3f + 1`: 4, 7, 10, y así sucesivamente hasta 31. Cada nodo debe tener su propia clave privada, pero la configuración de todos los nodos necesita el mismo conjunto de nodos de confianza.

## Cuentas de cliente {#client-accounts}

La cuenta de cliente de `client.toml` ya debe existir en la cadena. Se puede registrar en el manifiesto de génesis o mediante una transacción posterior. Evita usar la identidad que firma el génesis como cuenta de aplicación de larga duración; los privilegios del génesis solo se aplican durante la ronda de génesis, y los clientes de producción deberían usar sus propias cuentas y roles.
