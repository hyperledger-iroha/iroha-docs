---
translation_locale: es
translation_source: /guide/configure/genesis.md
translation_source_hash: 1734b399bf8a913716168f6b88b3e2976190488ed2cdce247b7ce89a6f9a1ec0
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-first-release-source-amendment
---

# Génesis {#genesis}

[`iroha` · `iroha3d` · `kagami`](/es/reference/binaries.md)

El génesis define el estado inicial de la cadena. La fuente editable es un manifiesto JSON, y un nodo de Iroha 3 consume un archivo Norito firmado. El hash del bloque de ese archivo firmado es el ID de la red, así que dos redes con archivos de génesis distintos son redes distintas aunque usen el mismo ID de cadena.

::: details Plantilla de origen de génesis predeterminada (defaults/genesis.template.json)

<<< @/snippets/genesis.json

:::

## Archivos {#files}

El repositorio original incluye una plantilla fuente incompleta en `defaults/genesis.template.json`. Un archivo `.template.json` no se puede validar ni firmar, y un nodo no puede usarlo. Las redes generadas con Kagami escriben un manifiesto completo y el archivo firmado en el directorio de salida:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

Tanto `kagami localnet generate` como `kagami network create` escriben estos archivos:

| Archivo | Contenido | Quién lo necesita |
| -------------------------- | ------------------------------------------------------- | --------------------------------------- |
| `genesis.json` | Manifiesto editable | La persona que crea la red |
| `genesis.signed.nrt` | Bloque génesis firmado | Todos los nodos |
| `genesis.expected_hash` | ID de la red, en una línea | Todos los nodos y todos los clientes |
| `genesis.public_key` | Clave que verifica la firma del génesis | Todos los nodos, mediante `[genesis]` |
| `nexus-amx-context.v1.bin` | Ajustes de SORA Nexus que cubre la firma | Todos los nodos, para obtener mensajes de error legibles |
| `genesis.private_key` | Clave de firma, en `secrets/` con `network create` | Nadie más que quien crea la red; mantenla sin conexión |

El `README.md` generado en ese directorio indica los archivos exactos y los comandos de inicio del perfil seleccionado.

## Configuración del nodo {#peer-configuration}

Los nodos apuntan al archivo de génesis firmado en la sección `[genesis]`. En una red creada con `kagami network create`, esta sección está en el `network.toml` compartido:

```toml
[genesis]
file = "genesis.signed.nrt"
public_key = "GENESIS_PUBLIC_KEY"
expected_hash_file = "genesis.expected_hash"
```

Usa `expected_hash = "hash:..."` para escribir el valor en el propio archivo. Un nodo que tiene un archivo de génesis incorrecto se niega a iniciar.

Todos los nodos de la red deben coincidir en el archivo de génesis firmado, su hash esperado y la clave pública del génesis.

## Qué fija el génesis {#what-genesis-fixes}

El génesis se ejecuta una vez, como bloque 1. Contiene:

- el ID de la cadena y el modo de consenso, `permissioned` o `npos`
- los primeros validadores, con una prueba de posesión de cada clave
- la cadencia de bloques, que no se puede cambiar más tarde
- las primeras cuentas, activos, permisos y parámetros en la cadena
- un compromiso con los ajustes de consenso de la configuración `nexus`, `gov` y `oracle` de cada nodo

La lista de validadores debe contener exactamente `3f + 1` nodos, de 4 a 31. Consulta [Configuración y gestión](/es/guide/configure/overview.md) para saber cómo comprueba un nodo su propio archivo con el génesis firmado.

## Firmar el génesis {#signing-genesis}

Si editas un manifiesto a mano, valídalo y fírmalo antes de iniciar los nodos:

```bash
mkdir ./signed
kagami genesis validate ./genesis.json
kagami genesis sign ./genesis.json \
  --private-key-file "$GENESIS_PRIVATE_KEY_FILE" \
  --config ./peer0.toml \
  --out-file ./signed/genesis.signed.nrt \
  --expected-hash-out ./signed/genesis.expected_hash \
  --nexus-context-output ./signed/nexus-amx-context.v1.bin
```

`--config` indica el archivo de nodo de un validador, que solo puede leer su propietario. Pásalo para que la firma cubra los ajustes que usan tus nodos. El archivo no debe usar `extends`. Escribe en un directorio nuevo, porque Kagami se niega a sustituir un `genesis.expected_hash` que contiene un ID distinto. Copia los tres archivos de salida en todos los nodos y entrega `genesis.expected_hash` a los clientes. Cada firma lleva una hora de creación, así que firmar de nuevo el mismo manifiesto crea un nuevo ID de red.

`GENESIS_PRIVATE_KEY_FILE` debe ser un archivo normal con un único enlace y modo `0600`, que pertenezca al propietario y contenga un solo multihash canónico de clave privada y un salto de línea final. Kagami rechaza los enlaces simbólicos y nunca acepta una clave privada de génesis sin procesar en la línea de comandos.

En ambos modos de consenso, el manifiesto debe enumerar los validadores con una prueba de posesión de cada clave. `kagami localnet generate` y `kagami network create` gestionan esos detalles automáticamente.

## Volver a confirmar el génesis {#recommitting-genesis}

Un nodo solo confirma el génesis cuando su almacenamiento está vacío. Para probar un génesis nuevo, detén los nodos y genera una red local nueva en un directorio vacío. No elimines solo el directorio de estado: un validador generado puede afirmar una sola vez que su clave es nueva y, después de eso, se niega a iniciar con un historial vacío.

No puedes sustituir el génesis en una red en funcionamiento. Un génesis firmado distinto es una red distinta, y sus nodos rechazan los bloques y las conexiones de la red anterior.
