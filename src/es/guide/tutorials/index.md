---
translation_locale: es
translation_source: /guide/tutorials/index.md
translation_source_hash: febc5578bb44a0dca169ef9c2de44ebdfbaf7b00a9e37c6f696be288c973d58d
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Tutoriales de los SDK {#sdk-tutorials}

Estas páginas resumen los puntos de entrada de cliente de Iroha 3 que se publican desde el espacio de trabajo principal, incluidos los nombres canónicos de los paquetes, las vías de instalación y unos puntos de partida mínimos.

## Orden recomendado {#recommended-order}

1. [Instalar Iroha 3](/es/get-started/install-iroha.md)
2. [Iniciar Iroha 3](/es/get-started/launch-iroha.md)
3. Elige un SDK:
   - [Rust](/es/guide/tutorials/rust.md)
   - [Python](/es/guide/tutorials/python.md)
   - [JavaScript / TypeScript](/es/guide/tutorials/javascript.md)
   - [Kotlin, Android y Java](/es/guide/tutorials/kotlin-java.md)
   - [Swift e iOS](/es/guide/tutorials/swift.md)
   - [C# y .NET](/es/guide/tutorials/csharp.md)
4. Revisa las [aplicaciones de ejemplo](/es/guide/tutorials/sample-apps.md) cuando quieras una referencia completa de aplicación cliente.
5. Usa la [autorización de Kaigi](/es/guide/tutorials/kaigi.md) para integrar las acciones del ciclo de vida de una reunión, vinculadas a pruebas, con el estado autenticado del libro mayor.
6. Comience el [recorrido por el lenguaje Kotodama](/es/guide/tutorials/kotodama.md) para escribir contratos y, después, use los [paquetes de Musubi](/es/guide/tutorials/musubi.md) para bibliotecas reutilizables de código fuente Kotodama con dependencias fijadas del registro en cadena.

## Elegir un SDK {#choose-an-sdk}

Compila cada SDK desde la misma revisión del código fuente que el nodo al que te conectas.

| SDK | Paquete | Requisitos | Algoritmos de clave para firmar |
| --- | --- | --- | --- |
| Rust | `iroha` | Rust 1.99.1 | todos los que habilita la compilación de `iroha` |
| Python | `iroha-python` | Python 3.10 o posterior | Ed25519 para transacciones cotizadas; otros algoritmos mediante las utilidades criptográficas |
| JavaScript | `@iroha/iroha-js` | Node.js 24, ESM | ML-DSA-65 de forma predeterminada, Ed25519 y otros |
| Kotlin y Java | `core-jvm`, `client-android` | nivel de API de Java 8 o API de Android 24 | ML-DSA-65, Ed25519 y otros |
| Swift | `IrohaSwift` | iOS 15 o macOS 12, herramientas de Swift 5.9 | ML-DSA-65 de forma predeterminada, Ed25519 y otros |
| C# | `Hyperledger.Iroha.Sdk` | .NET 10 | solo Ed25519 |

Salvo el crate de Rust, todos los SDK usan una biblioteca nativa compilada a partir del código fuente de Iroha para una parte o la totalidad de su trabajo con cuentas, codificación y firma. Cada página indica qué la necesita.

## El ejemplo compartido {#the-shared-example}

Todas las páginas de los SDK usan el mismo programa pequeño:

1. Conectarse a un endpoint de Torii.
2. Leer el estado del nodo y los saldos de una cuenta.
3. Transferir una unidad de un activo.
4. Esperar hasta que la transacción esté en `Applied`.
5. Comprueba que el nuevo destinatario tenga `1 XOR`.

Una transacción indica la red a la que está destinada, por lo que un cliente necesita tres valores además del endpoint: el ID de red, una clave privada y la cuenta que controla esa clave. El ID de red es el hash del bloque génesis de la red. No es el UUID `chain` de la configuración del cliente.

### Ejecutar la transferencia {#run-the-transfer}

Primero compila el SDK. Para JavaScript, usa una copia limpia del repositorio para que la compilación del componente nativo registre el código fuente sin modificaciones. Si usas la CLI, omite el SDK.

Inicia la [red generada](/es/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network). Guarda el archivo en la raíz del repositorio de Iroha.

[Descargar los proyectos con el código fuente](/examples/first-transfer.zip)

```bash
python3 -m zipfile -e first-transfer.zip .
```

Ejecuta una pestaña con Python 3.11 o posterior. Cada ejecución envía `1 XOR` a un nuevo destinatario.

::: code-group

```bash [CLI]
python3 first-transfer/run.py cli
```

```bash [Rust]
python3 first-transfer/run.py rust
```

```bash [Python]
python3 first-transfer/run.py python
```

```bash [JavaScript]
python3 first-transfer/run.py javascript
```

```bash [Kotlin]
python3 first-transfer/run.py kotlin
```

```bash [Swift]
python3 first-transfer/run.py swift
```

```bash [C#]
python3 first-transfer/run.py csharp
```

:::

Comprueba las dos últimas líneas. Para verificar el saldo por separado, sustituye `<RECIPIENT>` por la dirección mostrada.

```text
Applied and verified in 12.4 s
Recipient XOR 1
```

```bash
RECIPIENT='<RECIPIENT>'
ACCOUNT_PATH="$(python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' "$RECIPIENT")"
curl -fsS -H 'Accept: application/json' \
  "http://127.0.0.1:8080/v1/accounts/$ACCOUNT_PATH/assets"
```

### Preparar una red local {#prepare-a-local-network}

La configuración siguiente solo es necesaria para ejecutar fragmentos individuales.

[Genera e inicia una red local](/es/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network), y después crea una clave de destinatario y exporta los valores que leen los ejemplos. El cliente generado tiene una clave Ed25519 y saldo de XOR disponible:

```bash
kagami keys --algorithm ed25519 --out-dir ./recipient

export IROHA_TORII_URL=http://127.0.0.1:8080
export IROHA_NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"
export IROHA_PRIVATE_KEY_HEX="$(
  sed -n 's/^private_key = "802620\(.*\)"$/\1/p' ./localnet/client.toml | tr 'ABCDEF' 'abcdef'
)"
export IROHA_PUBLIC_KEY_HEX="$(
  sed -n 's/^public_key = "ed0120\(.*\)"$/\1/p' ./localnet/client.toml | tr 'ABCDEF' 'abcdef'
)"
export IROHA_ASSET_DEFINITION=6TEAJqbb8oEPmLncoNiMRbLEK6tw
export IROHA_RECIPIENT="$(
  iroha --config ./localnet/client.toml \
    tools address convert --network-prefix 753 "$(cat ./recipient/public.key)"
)"
```

`802620` marca una clave privada Ed25519 en la configuración, y `ed0120` marca una clave pública Ed25519. Los 64 dígitos hexadecimales que siguen a cada prefijo son la clave sin procesar que aceptan los SDK. El activo es XOR, que también paga la comisión de red en esta red. Con la política de cuentas predeterminada, la transferencia crea la cuenta del destinatario.

::: warning
Usa solo claves desechables en las variables de entorno. Una aplicación de producción carga su clave desde un almacén de claves o un gestor de secretos.
:::

### Qué significa "terminada" {#what-done-means}

Una solicitud HTTP aceptada no es una transacción terminada. Todos los SDK informan del éxito solo después de que el estado global del nodo muestre la transacción como `Applied` en un bloque. `Rejected` y `Expired` son fallos definitivos.

Si la conexión se interrumpe después del envío, el resultado se desconoce. Conserva el hash de la transacción y consulta su estado. No construyas ni envíes una segunda transacción: podrían aplicarse ambas.

## Ejemplos {#samples}

El espacio de trabajo original contiene recetas de JavaScript, proyectos de ejemplo para Swift/iOS y Android, y ejemplos de consola en C#.

- [Descripción general de las aplicaciones de ejemplo](/es/guide/tutorials/sample-apps.md)
- [Autorización de Kaigi en una aplicación de JavaScript](/es/guide/tutorials/kaigi.md)
- [Determinismo y aleatoriedad en Kotodama](/es/guide/tutorials/randomness.md)

## Fuente de referencia {#source-of-truth}

Todas las páginas de SDK de esta sección se derivan del espacio de trabajo original actual:

- `crates/iroha`
- `python/iroha_python`
- `javascript/iroha_js`
- `kotlin`
- `java/iroha_android` (réplica en Java de la interfaz de Android diseñada primero en Kotlin)
- `IrohaSwift`
- `csharp`
- `crates/musubi`

En caso de duda, da preferencia al README y a los metadatos de los paquetes de esos directorios; describen la revisión del código fuente que estás compilando.
