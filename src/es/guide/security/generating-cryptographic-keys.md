---
translation_locale: es
translation_source: /guide/security/generating-cryptographic-keys.md
translation_source_hash: bfb533793974c711a7283ca957cab05d3c0357f09174d12cae214f0ef7ecacdb
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Generar claves criptográficas {#generating-cryptographic-keys}

Usa `kagami keys` para generar material de claves de clientes, nodos y validadores para Iroha 3. Para preparar un nodo completo, usa en su lugar `kagami node init`. Crea las claves de validador, transporte y streaming junto con una configuración inicial. Consulta [Claves para el despliegue de la red](/es/guide/configure/keys-for-network-deployment.md).

## Uso básico {#basic-usage}

Desde la copia de trabajo del repositorio de Iroha:

```bash
cargo run --bin kagami -- keys --algorithm ed25519 --out-dir ./client-key
```

El directorio superior ya debe existir, y el directorio de destino no. Kagami lo crea de modo que solo tú puedas abrirlo. `kagami` escribe `public.key` y `private.key` con el modo `0600` y no muestra material de claves. Con `--pop`, también escribe `pop.hex`.

`--out-dir` falla de forma cerrada en las plataformas donde Kagami no puede imponer estas reglas del sistema de archivos, que limitan el acceso al propietario. El archivo de clave privada es una exportación sin cifrar, no un firmante de producción por hardware ni no exportable. Impórtalo en el perímetro de custodia aprobado y elimina la exportación según el procedimiento del despliegue.

## Algoritmos {#algorithms}

Sin `--algorithm`, Kagami crea una clave ML-DSA-65. Las opciones más habituales son:

| `--algorithm` | Nombre | Para qué usarlo |
| ------------- | ---------- | ---------------------------------------------------------------------------------------------------------------- |
| `ml-dsa` | ML-DSA-65 | Cuentas y validadores que deben resistir ataques de computadoras cuánticas. Las claves y las firmas son mucho más grandes |
| `ed25519` | Ed25519 | Cuentas de cliente, y las identidades de transporte y streaming de todos los nodos |
| `secp256k1` | secp256k1 | Cuentas de cliente que necesitan esta curva, por ejemplo para reutilizar billeteras existentes |
| `bls_normal` | BLS-normal | Validadores. Es el valor predeterminado de `kagami node init` |

Kagami también ofrece `ml-dsa-87`, `aigis-sig2-sm3`, `bls_small` y los conjuntos de parámetros de GOST R 34.10-2012. No genera claves SM2.

Una clave solo funciona en una red que permita su algoritmo. La lista de algoritmos permitidos para las cuentas es un parámetro en la cadena, `crypto_admission_policy_v1`, que se define en el génesis. Léelo desde cualquier nodo. La respuesta enumera los algoritmos en `allowed_signing`:

```bash
curl -fsS "$TORII/v1/accounts/capabilities"
```

Comprueba los algoritmos exactos que admite tu compilación con:

```bash
cargo run --bin kagami -- keys --help
```

## Claves de desarrollo deterministas {#deterministic-development-keys}

Para obtener datos de prueba reproducibles, pasa una semilla de 32 bytes codificada como 64 caracteres hexadecimales. Se acepta un prefijo `0x` opcional:

```bash
cargo run --bin kagami -- keys --algorithm ed25519 \
  --seed-hex 1111111111111111111111111111111111111111111111111111111111111111 \
  --out-dir ./fixture-client-key
```

La semilla es material de clave privada. Usa semillas deterministas solo para el desarrollo local y las pruebas. Omite `--seed-hex` para generar una clave de producción con la aleatoriedad del sistema operativo.

## Claves de consenso BLS y pruebas de posesión {#bls-consensus-keys-and-proofs-of-possession}

Los validadores usan claves BLS-normal o ML-DSA-65, y todos los validadores de una red usan el mismo algoritmo. Una prueba de posesión (PoP) demuestra que el operador tiene la clave privada. Genera una clave BLS-normal y su PoP con:

```bash
cargo run --bin kagami -- keys --algorithm bls_normal --pop \
  --out-dir ./validator-key
```

`--pop` solo es válido con `bls_normal` y `ml-dsa`; añade `pop.hex` al directorio de custodia. El génesis firmado exige una PoP correspondiente para cada validador con voto. En la configuración del nodo, `trusted_peers_pop` enumera los validadores y sus PoPs. Los nodos de confianza que no están en esa lista son observadores. Una lista vacía no define ningún validador, y un nodo rechaza una PoP que no sea válida, esté repetida o corresponda a un nodo que no es de confianza.

## Archivos de custodia generados {#custody-output}

`kagami keys` requiere `--out-dir` y nunca escribe material de claves privadas en la salida estándar. Lee `public.key`, `private.key` y el archivo opcional `pop.hex` del directorio generado. Cada archivo contiene un solo valor canónico seguido de un salto de línea, lo que facilita una automatización explícita basada en archivos:

```bash
PUBLIC_KEY=$(tr -d '\n' < ./client-key/public.key)
```

Para obtener la ayuda completa de Kagami en Markdown:

```bash
cargo run --bin kagami -- advanced markdown-help
```
