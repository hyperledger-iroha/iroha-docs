---
translation_locale: es
translation_source: /cookbook/smart-contracts.md
translation_source_hash: 5b4d56ca11a4ffaa0c552294912bc69e1d6020f7f58a18abdc4bd8c2907e5db4
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# Crear y desplegar un contrato inteligente {#build-and-deploy-a-smart-contract}

## Resultado {#outcome}

Escribe un pequeño contrato de Kotodama, pruébalo en tu equipo, despliégalo en una red local y llámalo. El contrato cuenta saludos en el estado del libro mayor.

## Requisitos previos {#prerequisites}

- Una copia de trabajo del repositorio de Iroha en el commit `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76`, con `kagami`, `iroha3d` e `iroha` de la misma compilación en tu `PATH`. Consulta [Instalar Iroha](/es/get-started/install-iroha.md).
- El compilador `koto`, de la misma página.
- `jq`.

No necesitas una cuenta con fondos. `kagami` crea una red local con una cuenta de desarrollador con fondos cuando despliegas.

Estas herramientas se reparten el trabajo:

| Herramienta | Úsala para |
| --- | --- |
| `koto` | comprobar, probar, dar formato y compilar archivos individuales de Kotodama |
| `kagami contract` | desplegar contratos en una red local y llamarlos |
| `musubi` | gestionar un contrato como paquete y desplegarlo en Taira o en otra red |
| `iroha contract` | depurar bytecode en local y leer contratos en cualquier red |

## Pasos {#steps}

### 1. Escribir el contrato {#_1-write-the-contract}

Crea un directorio en tu repositorio de Git y guarda este archivo como `contracts/hello.ko`. Es el [ejemplo `hello`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/hello/hello.ko) del repositorio de Iroha:

```kotodama file=contracts/hello.ko
seiyaku Hello {
    state int greetings;

    // Runs once after deployment, before any other entrypoint can be called.
    hajimari() {
        greetings = 0;
    }

    kotoage fn greet() authorize(anyone) -> int {
        debug::info("Hello from Kotodama");
        greetings = greetings + 1;
        return greetings;
    }

    view fn count() authorize(anyone) -> int {
        return greetings;
    }
}
```

| Palabra clave | Significado |
| --- | --- |
| `seiyaku` | un contrato |
| `state` | un valor que el libro mayor conserva entre llamadas |
| `hajimari` | la función que define el primer estado; se ejecuta una sola vez |
| `kotoage fn` | una función pública que llama una transacción; puede cambiar el estado |
| `view fn` | una función pública que solo lee el estado; no necesita transacción |
| `authorize(anyone)` | quién puede llamar a la función; todas las funciones públicas deben indicarlo |

Kotodama se compila a bytecode para la Iroha Virtual Machine (IVM). No es un lenguaje fuente para WASM ni EVM.

### 2. Probarlo {#_2-test-it}

Las pruebas están en un módulo aparte que nombra el contrato. Guarda este archivo como `tests/hello.test.ko`:

```kotodama file=tests/hello.test.ko test
module HelloTests {
    koto_test { target: "../contracts/hello.ko" }

    fixture accounts {
        actor("alice");
        grant_seiyaku_lifecycle_permission("alice", "hajimari");
    }

    #[test(fixture = "accounts")]
    fn greet_counts_up() {
        test::invoke_kotoage_as(actor: "alice", kotoage: "hajimari", arguments: {});
        test::invoke_kotoage_as(actor: "alice", kotoage: "greet", arguments: {});
        let counted = test::invoke_kotoage(kotoage: "count", arguments: {});
        test::assert_eq(actual: counted, expected: 1);
    }
}
```

Comprueba el contrato y después ejecuta la prueba. La prueba ejecuta el contrato compilado en una IVM local, sin una red:

```bash
koto check contracts/hello.ko
koto test tests/hello.test.ko
```

### 3. Compilar y examinar el bytecode {#_3-compile-and-inspect-the-bytecode}

`kagami contract deploy` compila por ti. Compila tú mismo el archivo cuando quieras revisar el artefacto exacto o ejecutar un punto de entrada en el depurador:

```bash
mkdir -p build
koto build contracts/hello.ko \
  --out build/hello.to \
  --manifest-out build/hello.manifest.json

jq . build/hello.manifest.json
```

El archivo `.to` es el bytecode. El manifiesto enumera los puntos de entrada, sus argumentos y quién puede llamarlos. Para confirmar más adelante que ambos archivos siguen correspondiendo al código fuente, repite el comando con `--verify`; no escribe nada.

### 4. Desplegarlo en una red local {#_4-deploy-it-to-a-local-network}

```bash
kagami localnet up
kagami contract deploy contracts/hello.ko --json > build/deployment.json

jq '{alias: .receipt.contract_alias, address: .receipt.contract_address}' \
  build/deployment.json
```

`deploy` compila el código fuente, sube el bytecode, registra el manifiesto y crea la instancia del contrato. Firma cada transacción en tu equipo y espera hasta que esté en Applied. El contrato recibe el alias `Hello::universal`: su nombre en el espacio de datos `universal`.

Si un despliegue se detiene a medias, `kagami contract saved` muestra su diario. Ejecuta `kagami contract deploy --resume <JOURNAL>` para continuar con las mismas transacciones firmadas.

### 5. Inicializarlo y llamarlo {#_5-initialize-and-call-it}

El despliegue no ejecuta `hajimari`. El contrato rechaza cualquier otra llamada hasta que lo ejecutes:

```bash
kagami contract call Hello::universal --entrypoint hajimari
kagami contract call Hello::universal --entrypoint greet --readback count
```

Cada llamada es una transacción que paga una comisión. `--max-fee` define lo máximo que aceptas pagar; el valor predeterminado es 1000 unidades del activo de comisión de la red. `--readback` ejecuta una vista después de que la llamada esté en Applied y muestra su resultado.

Pasa los argumentos como un único objeto JSON. Escribe los valores `int` como cadenas decimales, por ejemplo `--args '{"step":"2"}'`.

### 6. Desplegar en Taira {#_6-deploy-to-taira}

`kagami` administra tus propias redes. Para Taira, coloca el contrato en un paquete de Musubi, que lo vincula a una billetera y a un alias de contrato en un dominio de tu propiedad:

```bash
musubi new coffee-club
cd coffee-club
musubi test

musubi wallet create
musubi wallet fund
musubi wallet namespace '<YOUR_DOMAIN>.universal'
musubi network configure taira --wallet default \
  --contract coffee-club --alias 'coffee::<YOUR_DOMAIN>.universal'
musubi deploy --activate
```

Una cuenta ordinaria con fondos puede desplegar; no se necesita ninguna concesión del operador. Un dominio cuesta un alquiler anual, así que lee la cotización. Consulta [Paquetes de Musubi](/es/guide/tutorials/musubi.md) para ver las llamadas, las vistas y las actualizaciones.

## Verificar {#verify}

Lee el contador sin una transacción:

```bash
kagami contract view Hello::universal --entrypoint count
```

El resultado es `"1"` después de un saludo. Después, lee el mismo contrato con la CLI `iroha`, que funciona con cualquier red y cualquier configuración del cliente:

```bash
CONFIG="$(kagami context show --json | jq -er .client_config)"

iroha --config "$CONFIG" contract alias resolve Hello::universal
iroha --config "$CONFIG" contract view \
  --contract-alias Hello::universal \
  --entrypoint count
```

El alias debe resolverse en la dirección de `build/deployment.json`. Detén la red con `kagami localnet down`; conserva el libro mayor.

## Solución de problemas {#troubleshooting}

- `koto` muestra un código con cada error del compilador. `koto explain <CODE>` indica qué significa y cómo corregirlo.
- Una llamada rechazada antes de la inicialización significa que `hajimari` no se ha ejecutado. La salida del despliegue muestra el comando exacto.
- Un llamador sin permiso se rechaza cuando el punto de entrada declara uno, como `authorize(Increment)`. El propietario del contrato lo concede con `CanUseContractPermission`; consulta [Contratos inteligentes](/es/blockchain/smart-contracts.md).
- Un contrato que mueve activos o cambia otros objetos del libro mayor actúa como su propia cuenta. Concede los permisos y saldos necesarios a esa cuenta, no al llamador.
- `kagami` e `iroha3d` deben proceder de la misma compilación. Si `localnet up` rechaza el libro mayor almacenado después de volver a compilar, ejecuta `kagami localnet reset local`.
- `deployment authority lacks CanManageAccountAlias`, o el mensaje del ejecutor `authority is not permitted to manage contract alias`, significa que la cuenta no puede vincular ese alias. Use un alias en un dominio que le pertenezca, u obtenga del propietario de ese ámbito la concesión exacta del alias o la de su dominio o espacio de datos; en una red local, concédala en el génesis.
- Un desajuste del manifiesto técnico o de la ABI significa que el bytecode, el manifiesto técnico y el tiempo de ejecución del software del nodo no describen el mismo artefacto. Reconstruya en el commit fijado y luego vuelva a ejecutar la compilación con `--verify`.
- Una red puede proteger un espacio de nombres. En él, los contratos se despliegan mediante una propuesta de gobernanza aprobada, y un despliegue directo se rechaza.

## Código fuente y documentos relacionados {#source-and-related-docs}

- [Ejemplos de contratos en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/README.md)
- [Comando de la cadena de herramientas de Kotodama en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_toolchain/src/bin/koto.rs)
- [Guía de Kagami en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami/README.md)
- [Especificación del despliegue de contratos en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/contract_deployment.md)
- [Pruebas de integración de contratos en el commit fijado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/contracts.rs)
- [Contratos inteligentes](/es/blockchain/smart-contracts.md)
- [Referencia de la CLI](/es/get-started/operate-iroha-via-cli.md)
