---
translation_locale: es
translation_source: /reference/ffi.md
translation_source_hash: e30aa0c58c9a349d78a28cd1e4bfc5a73f98953be13501e497a81903bf64ece1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Interfaces de funciones externas (FFI) {#foreign-function-interfaces-ffi}

Los SDK de Swift, Kotlin, Java y .NET llaman al código Rust de Iroha a través de una única biblioteca nativa, `connect_norito_bridge`. En esta página se explica qué hace la biblioteca, cómo la carga cada SDK y cómo llamarla desde tu propio código compatible con C.

La mayoría de las aplicaciones nunca llaman directamente a la biblioteca. Usa un [SDK](/es/guide/tutorials/index.md) cuando exista uno para tu lenguaje.

## Por qué usar FFI {#why-ffi}

Una interfaz de funciones externas (FFI) permite que el código de un lenguaje llame a código de otro. Iroha la usa para que todos los SDK ejecuten la misma implementación en Rust de las operaciones en las que una pequeña diferencia sería un problema de seguridad:

- comprobar direcciones de cuenta, nombres de dominio y otros nombres
- codificar instrucciones y firmar transacciones
- crear y comprobar pruebas de conocimiento cero para transferencias privadas y llamadas privadas de Kaigi
- ejecutar la billetera sin conexión Kagemusha

Un SDK que no puede cargar la biblioteca devuelve un error en estas operaciones. No recurre a una implementación distinta.

## Cómo carga cada SDK el código nativo {#how-each-sdk-loads-native-code}

| SDK | Biblioteca nativa | Cómo se carga |
| ----------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| Swift | `connect_norito_bridge` | `NoritoBridge.xcframework` estático, enlazado por Swift Package Manager |
| Kotlin y Java | `connect_norito_bridge` | JNI. Los paquetes de Android la incluyen; las pruebas de JVM en el host leen el directorio de `IROHA_NATIVE_LIBRARY_PATH` |
| C# / .NET | `connect_norito_bridge` | P/Invoke. El paquete NuGet contiene compilaciones para `linux-x64`, `linux-arm64`, `osx-x64`, `osx-arm64` y `win-x64` |
| JavaScript / TypeScript | `iroha_js_host` | Complemento de Node.js compilado con `npm run build:native`; los puntos de entrada para navegador no lo usan |
| Python | `iroha_native._crypto` | Módulo de extensión de Python en el wheel independiente `iroha-native` |
| Rust | Ninguna | Las aplicaciones usan directamente los crates de Rust |

Las bibliotecas de JavaScript y Python son crates de Rust independientes. El resto de esta página trata de `connect_norito_bridge`.

## Compilar el puente {#build-the-bridge}

Compílalo desde la misma revisión del código fuente que el SDK y el nodo:

```bash
cargo build --locked --release -p connect_norito_bridge --lib
```

La compilación produce una biblioteca dinámica, una biblioteca estática y una biblioteca de Rust. Las declaraciones de C están en [`connect_norito_bridge.h`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/include/connect_norito_bridge.h). Para las plataformas de Apple, usa [`scripts/build_norito_xcframework.sh`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/scripts/build_norito_xcframework.sh), que empaqueta la biblioteca para Swift Package Manager.

## Comprobar primero la versión {#check-the-version-first}

La biblioteca y su archivo de cabecera comparten una versión de ABI (interfaz binaria de aplicación). Compáralas antes de cualquier otra llamada y detente si difieren:

```c
#include <stdio.h>
#include "connect_norito_bridge.h"

int main(void) {
    if (connect_norito_bridge_abi_version() != CONNECT_NORITO_BRIDGE_ABI_VERSION) {
        fprintf(stderr, "bridge and header do not match\n");
        return 1;
    }
    return 0;
}
```

La versión en esta revisión es `34`. El número por sí solo no demuestra que una función esté presente, por lo que un programa que carga la biblioteca en tiempo de ejecución también debe buscar cada función que necesita.

## Reglas de llamada {#calling-rules}

Las funciones de C siguen el mismo patrón:

- **Valor de retorno.** `0` significa éxito. Un número negativo es un código de error. El archivo de cabecera da nombre a los códigos y describe cualquier función que se comporte de otro modo.
- **Entrada.** Pasa un puntero y una longitud. Las cadenas son UTF-8 y no necesitan un byte cero final.
- **Salida.** Pasa la dirección de un puntero y la dirección de una longitud. Si la llamada se completa correctamente, la biblioteca asigna un búfer y rellena ambos valores.
- **Propiedad.** El búfer devuelto te pertenece y debes liberarlo con `connect_norito_free`. No uses la función `free` de C.
- **Datos privados.** Libera los búferes de las funciones `iroha_privacy_*` con `iroha_privacy_free_buffer`, que además borra la memoria.

::: warning

La biblioteca no puede comprobar si un puntero es válido. Una longitud incorrecta, un búfer usado después de liberarlo o una salida que se solapa con una entrada son comportamiento indefinido.

:::

## Ejemplo {#example}

Esta función comprueba una dirección de cuenta para una red y lee su ID de cuenta de 50 bytes:

```c
#include <stdint.h>
#include <string.h>
#include "connect_norito_bridge.h"

int read_account_id(const char *address, uint16_t network, uint8_t account_id[50]) {
    uint8_t *canonical = NULL, *error = NULL;
    unsigned long canonical_len = 0, error_len = 0;
    uint16_t prefix = 0;

    int32_t status = connect_norito_account_address_parse(
        address, strlen(address), network, 1,
        &canonical, &canonical_len, &prefix, &error, &error_len);

    int ok = status == 0 && canonical_len == 50;
    if (ok) {
        memcpy(account_id, canonical, 50);
    }
    connect_norito_free(canonical);
    connect_norito_free(error);
    return ok ? 0 : -1;
}
```

El cuarto argumento indica que `network` es el discriminante de cadena esperado. Si la dirección es incorrecta, la función devuelve `-200` y `error` contiene una descripción en JSON. Consulta [Direcciones de cuenta I105](./i105.md) para ver el formato.

## Funciones habituales {#common-functions}

| Tarea | Función |
| ------------------------------------------------------ | ------------------------------------------------------------------------------- |
| Leer o escribir una dirección de cuenta | `connect_norito_account_address_parse`, `connect_norito_account_address_render` |
| Comprobar una clave pública antes de derivar de ella una cuenta | `connect_norito_account_public_key_admit_v1` |
| Comprobar un nombre `domain.dataspace` | `connect_norito_domain_id_validate_v1` |
| Comprobar un nombre | `connect_norito_name_validate_v1` |
| Firmar la carga útil codificada de una transacción | `connect_norito_sign_transaction_payload_v1` |
| Mostrar una transacción firmada como JSON | `connect_norito_decode_signed_transaction_json_v1` |
| Convertir una instrucción entre los dos diseños de Norito | `connect_norito_transcode_instruction_v1` |

Las funciones que dependen del [diseño de Norito](./norito.md) lo reciben como argumento: `CONNECT_NORITO_LAYOUT_CURRENT` (`0`) o `CONNECT_NORITO_LAYOUT_DENSE` (`1`). La biblioteca nunca deduce el diseño a partir de los bytes.

El archivo de cabecera también declara funciones para comisiones minoristas, comprobaciones de transacciones confirmadas, liquidaciones privadas, Kaigi, papeletas del Parlamento, SoraFS y la billetera Kagemusha. El [README del puente](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/README.md) describe sus reglas de seguridad.
