---
translation_locale: es
translation_source: /reference/genesis.md
translation_source_hash: 05bed3791b963e6f4c0cf2968e34cabc5a52d7c8b9d8b63d7c1fb303e9f59953
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Referencia del génesis {#genesis-reference}

[`iroha` · `iroha3d` · `kagami`](/es/reference/binaries.md)

En el flujo de trabajo actual de Iroha 3, un manifiesto `genesis.json` describe las primeras transacciones y los parámetros que se aplicarán cuando se inicie la red.

El artefacto firmado que se distribuye a los nodos es un archivo `.nrt` codificado en Norito que produce `kagami genesis sign`.

En esta página se enumeran los campos del manifiesto y se muestra cómo generar, firmar y distribuir un bloque génesis a mano. En una red de desarrollo, `kagami localnet up` hace todo esto por ti. Para validadores en máquinas separadas, usa `kagami node init` y `kagami network create`, como describe la [guía del génesis](/es/guide/configure/genesis.md).

## Campos principales {#main-fields}

Un manifiesto de génesis puede definir:

- `chain` para el identificador de la cadena
- `chain_discriminant` para el [prefijo de red I105](/es/reference/i105.md) de los ID de cuenta del manifiesto
- `executor` para una ruta opcional al bytecode de actualización del ejecutor
- `ivm_dir` para las bibliotecas de IVM que usan los disparadores y las actualizaciones
- `consensus_mode` para el modo de consenso que usa la red, `Permissioned` o `Npos`
- `wire_protocol_version` para la versión del protocolo de consenso, que es `1`
- `consensus_fingerprint` para una huella opcional de los parámetros de consenso
- `sumeragi_context` para los ajustes de consenso que todos los nodos deben compartir, como el diseño de disponibilidad de datos y los hashes de las políticas
- `transactions` para las actualizaciones de parámetros, las instrucciones, los disparadores y la topología, en orden
- `crypto_admission_policy` para los algoritmos de firma que pueden usar las cuentas; este campo es obligatorio

Dentro de `transactions`, las entradas de topología emparejan los ID de los nodos con sus PoPs:

```json
{
  "peer": "ea0130...",
  "pop_hex": "0xabcd..."
}
```

Una PoP, o prueba de posesión, demuestra que el nodo tiene la clave privada de su identidad de validador. Puede faltar mientras editas el manifiesto, pero debe estar presente antes de firmar. La topología debe contener exactamente `3f + 1` validadores, entre 4 y 31.

## Generar un manifiesto {#generate-a-manifest}

Usa Kagami para generar una plantilla:

```bash
# List the --allowed-signing values in this order:
# ed25519, secp256k1, bls_normal, bls_small, ml-dsa
kagami genesis generate \
  --chain-id <CHAIN_ID> \
  --consensus-mode npos \
  --ivm-dir defaults \
  --allowed-signing ed25519 \
  --allowed-signing secp256k1 \
  --allowed-signing bls_normal \
  --allowed-signing ml-dsa \
  --genesis-public-key <PUBLIC_KEY> > genesis.json
```

Repite `--allowed-signing` para cada algoritmo de la política. Kagami no añade nada que omitas. Usa `--profile` con `iroha3-dev`, `iroha3-taira` o `iroha3-nexus` para seleccionar el ID de cadena, los tiempos de bloque y el modo de consenso de una red conocida.

Para el espacio de datos público de SORA Nexus, el modo de consenso esperado es `npos`. Otros despliegues de Iroha 3 pueden utilizar consenso con permisos o NPoS, según el perfil de destino.

## Firmar el manifiesto {#sign-the-manifest}

Después de editar y validar el JSON, fírmalo para obtener un bloque `.nrt` desplegable:

```bash
kagami genesis sign genesis.json \
  --private-key-file <MODE_0600_PRIVATE_KEY_FILE> \
  --out-file genesis.signed.nrt \
  --expected-hash-out genesis.expected_hash
```

`kagami genesis sign` deriva el par de claves de génesis de la clave privada contenida en un archivo regular de enlace único en posesión del propietario para producir el bloque firmado desplegable. Pase `--expected-public-key` para exigir que coincida con la clave pública de génesis publicada. El archivo debe contener un multihash de clave privada canónica seguido de un salto de línea; Kagami rechaza enlaces simbólicos y modos distintos a `0600`. No se aceptan claves privadas en crudo en la línea de comandos. El resultado es el archivo al que los pares de la red deben hacer referencia desde su configuración.

`genesis.expected_hash` contiene el ID de red: el hash comprobado del bloque génesis firmado. Envíalo a los operadores de los nodos y a los usuarios de los clientes por un canal en el que confíen. Así, cada uno puede confirmar que un bloque génesis pertenece a la red prevista.

## Configurar `iroha3d` {#configure-iroha3d}

Indica al daemon el bloque génesis firmado:

```toml
[genesis]
file = "genesis.signed.nrt"
public_key = "<PUBLIC_KEY>"
expected_hash_file = "genesis.expected_hash"
```

El hash esperado es obligatorio, incluso cuando el nodo tiene el archivo firmado. Define `expected_hash_file` o `expected_hash`. Los clientes usan el mismo archivo como su `network_id_file`.

## Herramientas relacionadas {#related-tools}

| Comando | Propósito |
| ---------------------------------- | --------------------------------------------------------------------------- |
| `kagami genesis validate` | Comprobar un manifiesto e informar de los identificadores no válidos |
| `kagami genesis validate-prepared` | Comprobar que un manifiesto, un bloque firmado, un firmante y un ID de red se corresponden entre sí |
| `kagami genesis normalize` | Expandir un manifiesto y mostrar las transacciones finales en orden |
| `kagami genesis embed-pop` | Añadir pruebas de posesión a un manifiesto |
| `kagami genesis materialize` | Completar una plantilla de origen con el activo que los validadores NPoS depositan en stake |
| `kagami verify` | Comprobar un manifiesto con un perfil con nombre |
| `kagami localnet generate` | Generar un paquete local completo con un génesis firmado |
| `cargo xtask kagami-profiles` | Generar los paquetes de los perfiles con nombre |

Para conocer la implementación del generador y los detalles del comando, consulta el [Kagami README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami/README.md).
