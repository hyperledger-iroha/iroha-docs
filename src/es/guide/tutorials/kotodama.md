---
translation_locale: es
translation_source: /guide/tutorials/kotodama.md
translation_source_hash: 83878998fdefbaba16d090eb6d1e0549824f3b3c041b9fc9c4afc61bfb45cda0
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Recorrido por el lenguaje Kotodama {#kotodama-language-tour}

Kotodama compila código fuente `.ko` en bytecode `.to` para la Máquina Virtual de Iroha (IVM). Un `seiyaku` es un contrato desplegado con puntos de entrada públicos con nombre, estado duradero y reglas de acceso explícitas. Un `module` contiene declaraciones de código fuente reutilizables que un paquete puede exportar.

Use el compilador `koto` para unidades de código fuente individuales y [Musubi](./musubi.md) para proyectos con `Musubi.toml`, dependencias y varios objetivos. Compile el compilador, el SDK y el nodo a partir de la misma revisión del código fuente para que sus reglas de ABI V1 y de gas coincidan. En una copia de trabajo de Iroha, ejecute el compilador como `cargo run -p kotodama_toolchain --bin koto --`, o coloque el binario `koto` compilado en su `PATH`, como suponen los comandos siguientes.

## Un contrato completo {#a-complete-contract}

Guarde esto como `counter.ko`:

```kotodama file=counter.ko
seiyaku Counter {
    permission Increment;

    error enum CounterError {
        ZeroStep = 1,
    }

    event Incremented {
        int step,
        int total,
    }

    state int count;

    hajimari() {
        count = 0;
    }

    kotoage fn increment(int step) authorize(Increment) {
        require(step > 0, CounterError::ZeroStep);
        count = count + step;
        emit Incremented {
            step: step,
            total: count,
        };
    }

    view fn current() authorize(anyone) -> int {
        return count;
    }
}
```

Compruebe, formatee y compile el contrato, e inspeccione su interfaz pública:

```sh
koto check counter.ko
koto fmt counter.ko
koto build counter.ko
koto doc counter.ko
koto doc --builtins
```

El perfil de compilación predeterminado es `dev`, y las salidas se guardan en `target/kotodama/dev`: `counter.to`, `counter.manifest.json` y archivos complementarios indexados por hash que incluyen el mapa de código fuente. El artefacto `.to` vincula la interfaz que admite el nodo. Su manifiesto y su mapa de código fuente permiten a las herramientas codificar llamadas y explicar fallos con respecto a ese artefacto exacto.

La instancia desplegada permanece pendiente hasta que se completa su gancho `hajimari`; la cuenta que ejecuta el gancho necesita para ello el permiso [`CanInvokeContractEntrypoint`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs) para la dirección desplegada y el selector exacto del gancho. La cuenta propietaria actual de la instancia puede conceder `Increment` como `CanUseContractPermission` para la dirección desplegada a las cuentas que puedan llamar a `increment`. Quien ya posea esa misma concesión también puede delegarla. Cualquiera puede invocar `current`, porque su declaración indica explícitamente `authorize(anyone)`. Una concesión para una dirección desplegada no abre otra dirección, aunque ambas ejecuten un bytecode idéntico.

## Las palabras clave de marca {#the-branded-keywords}

Cada par de romaji y kanji es una palabra clave. Mezcla las ortografías libremente; el formato conserva la ortografía que escribiste.

| Romaji | Kanji | Significado en un contrato |
| ---------- | -------- | ------------------------------- |
|`seiyaku` |`誓約` |Declaración del contrato |
|`kotoage` |`言挙げ` |Punto de entrada público de mutación |
|`hajimari` |`始まり` |Gancho de activación inicial |
|`kaizen` |`改善` |Gancho de migración del código de reemplazo |

Use `view fn` para una lectura pública y `fn` para una función auxiliar privada. La pureza de las vistas también se comprueba a través de las llamadas a funciones auxiliares. Los ganchos de ciclo de vida usan una autorización controlada por el entorno de ejecución y no tienen cláusula `authorize` en el código fuente.

El editor explica ambas ortografías y el terminal proporciona el mismo glosario:

```sh
koto explain kotoage
koto explain 言挙げ
```

## Las declaraciones y las llamadas {#declarations-and-calls}

Las declaraciones ponen primero el tipo: `int amount`. Las llamadas nombran cada argumento con la etiqueta de su parámetro declarado: `amount: 30`. Las llamadas a funciones privadas también aceptan argumentos posicionales; las llamadas a otro contrato requieren todas las etiquetas. La cláusula de autorización va antes del tipo de retorno, como en `authorize(anyone) -> int`.

```kotodama
seiyaku Quotes {
    fn double(int amount) -> int {
        return amount * 2;
    }

    view fn quote(int amount) authorize(anyone) -> int {
        return double(amount: amount);
    }
}
```

`let` crea un enlace inmutable; `var` permite la asignación. Actualizar un registro local leído desde el estado no lo guarda automáticamente. Escriba el registro actualizado de nuevo a su ranura de estado escalar o entrada `StateMap`.

Use `int` para enteros comprobados, `decimal` para valores decimales con signo y `quantity` para cantidades no negativas. La aritmética nunca se desborda silenciosamente ni cambia a coma flotante. La división de `int` trunca hacia cero. Una división de `decimal` o `quantity` cuyo resultado exacto no se puede representar termina con un fallo numérico tipado; use una operación de redondeo explícita cuando el redondeo forme parte de la regla de la aplicación. En los límites de una API JSON, estos valores numéricos son cadenas decimales.

## Enumeraciones nominales {#nominal-enums}

Use un `enum` ordinario para un valor de aplicación finito. Cada variante tiene un código explícito distinto de cero; el orden de declaración no determina su identidad. Un emparejamiento de patrones debe cubrir cada variante exactamente una vez.

```kotodama
seiyaku StatusCodes {
    enum Status {
        Active = 1,
        Paused = 7,
    }

    view fn priority(Status status) authorize(anyone) -> int {
        return match status {
            Status::Active => 10,
            Status::Paused => 0,
        };
    }
}
```

Los tipos de declaraciones diferentes siguen siendo distintos aunque coincidan los nombres y códigos de sus variantes. Los valores de enumeración pueden aparecer en registros, opciones, resultados, listas acotadas y estado almacenado. Las llamadas JSON usan el nombre exacto de la variante, por ejemplo `{"status":"Paused"}`, y rechazan un código numérico o una expresión calificada del código fuente. El manifiesto firmado registra las enumeraciones ordinarias en `enum_types`; los errores de aplicación tienen su propio catálogo.

## Valores ausentes y errores de aplicación {#missing-values-and-application-errors}

`Option<T>` hace explícita la ausencia. `StateMap.get(key)` devuelve una opción; use un emparejamiento de patrones, un valor predeterminado explícito o `.expect(Error::Variant)` según la regla de la aplicación. `Option::none` es distinto de un valor unitario presente. El argumento predeterminado de `.unwrap_or(value)` se evalúa de forma anticipada; `.expect(error)` solo evalúa su expresión de error en caso de fallo.

Un `error enum` declara fallos nominales de la aplicación con códigos explícitos distintos de cero. `require(condition, Error::Variant)` aborta si la condición es falsa. El rechazo identifica el tipo de error y la variante exactos. `Result<T, E>` permite que un punto de entrada devuelva un error de aplicación recuperable. Su carga útil de error puede ser cualquier tipo de valor admitido, incluida una enumeración ordinaria. Generar un rechazo con `require` o `.expect` requiere una variante de `error enum`.

Devolver un `Result::err` externo desde una mutación pública revierte el estado de esa invocación y sus efectos en cola, incluidas las llamadas anidadas que se completaron correctamente. Se conservan el valor de error, el gas consumido y las dependencias de lectura. Un `Result` dentro de otro valor devuelto son datos ordinarios. Las funciones auxiliares privadas conservan la semántica de valores ordinaria.

## Autoridad y custodia {#authority-and-custody}

Un permiso de punto de entrada controla quién puede invocar el punto de entrada. Las operaciones del libro mayor también comprueban sus propios permisos sobre el sujeto del contrato que se ejecuta. Conceder `Increment` no concede permiso para transferir fondos ni para cambiar los metadatos de otra persona.

`context::authority()` identifica al llamador inmediato. En una llamada anidada entre contratos, es el sujeto del contrato que llama. Use `context::seiyaku_subject()` para obtener el sujeto propio del contrato actual. El entorno de ejecución rechaza las llamadas a una dirección de contrato que ya está activa, incluidas las vistas, y limita el anidamiento a 32 llamadas.

Use permisos de instancia declarados para los roles de la aplicación. Un `import permission` explícito vincula un permiso compartido de la cadena cuando la aplicación lo necesita; una cadena de texto arbitraria no es una política de autorización.

## Llamadas tipadas a contratos y eventos {#typed-contract-calls-and-events}

Importe el artefacto `.to` completo del contrato al que pretende llamar. La ruta de importación es relativa al archivo de código fuente y permanece en su inventario de código fuente propiedad del paquete. Por ejemplo, con `pool.to` capturado junto al código fuente, declare `import seiyaku "pool.to" as Pool;` dentro del `seiyaku` que llama. Dentro de una función que modifica el estado, vincule la dirección y llame al método importado:

```text
let pool = Pool::at(address: pool_address);
let received = pool.swap(amount_in: amount, min_out: minimum);
```

El compilador comprueba los nombres de los métodos, las etiquetas, los tipos de los argumentos y los tipos de retorno con respecto a ese artefacto admitido. En tiempo de ejecución, la dirección debe resolverse al mismo hash de código y al mismo punto de entrada. Por lo tanto, reemplazar el código del contrato llamado requiere volver a compilar los llamadores con su nuevo artefacto. La referencia es opaca; use sus métodos admitidos en lugar de un selector sin tipo o de una carga útil JSON.

Una vista puede llamar a otra vista. Un punto de entrada que modifica el estado puede llamar a una vista o a una mutación. Cada llamada anidada aplica las reglas de ciclo de vida y de permisos del contrato llamado. Los tipos de usuario conservan su identidad nominal completa a través del límite. Use `Pool::Receipt` para un tipo público declarado por el propio `Pool` y `Pool::Data::Receipt` para un tipo público inequívoco declarado por su módulo `Data`. Si hay versiones de dependencias en conflicto, vincule explícitamente la identidad exacta:

```text
import type "dex.universal/data@1.0.0::Data::Receipt" from Pool as OldReceipt;
```

El contador anterior declara `Incremented` y lo emite después de una actualización correcta. La interfaz firmada fija el esquema del evento. Cada emisión confirmada registra la dirección del contrato, el hash de código, el punto de entrada, el llamador y la carga útil vinculada al esquema, en orden de emisión. Una invocación fallida o revertida no publica ninguna de sus emisiones.

## Prueba el contrato {#test-the-contract}

Guarde esto junto a `counter.ko` como `counter.test.ko`:

```kotodama file=counter.test.ko test
module CounterTests {
    koto_test { target: "counter.ko" }

    fixture people {
        actor("owner");
        actor("stranger");
        grant_seiyaku_lifecycle_permission("owner", "hajimari");
        grant_seiyaku_permission("owner", "Increment");
    }

    #[test(fixture = "people")]
    fn counts_authorized_updates() {
        test::invoke_kotoage_as(actor: "owner", kotoage: "hajimari", arguments: {});
        test::invoke_kotoage_as(actor: "owner", kotoage: "increment", arguments: { step: 3 });
        let value = test::invoke_kotoage(kotoage: "current", arguments: {});
        test::assert_eq(actual: value, expected: 3);
        test::expect_reject_as(
            actor: "stranger",
            kotoage: "increment",
            arguments: { step: 1 },
            expected: test::Rejection::PermissionDenied,
        );
        test::expect_reject_as(
            actor: "owner",
            kotoage: "increment",
            arguments: { step: 0 },
            expected: CounterError::ZeroStep,
        );
    }
}
```

```sh
koto test counter.test.ko
koto test coverage counter.test.ko
koto test trace counter.test.ko
```

Los argumentos de prueba son valores tipados ordinarios: `step: 3` es un entero, y un cursor o un registro nominal conserva su tipo a lo largo de la llamada. El compilador rechaza los argumentos ausentes, sobrantes, con tipo incorrecto o mal escritos antes de ejecutar las pruebas. Las funciones auxiliares privadas del módulo de pruebas también pueden llamar a las funciones integradas `test::`, de modo que la preparación se puede compartir; las funciones auxiliares propias del contrato no pueden.

Cada prueba parte de su propio entorno de prueba. `actor("owner")` deriva una cuenta de prueba de forma determinista a partir de su alias y del discriminante de cadena seleccionado. Estas cuentas son datos de prueba locales. La activación es explícita: las llamadas ordinarias antes de que se complete `hajimari` informan de un rechazo del ciclo de vida. Los informes de prueba incluyen los recuentos de gas y de ciclos y las ubicaciones en el código fuente. Un `test::assert_eq` fallido también informa de los valores real y esperado cuando se pueden representar. Las trazas muestran los registros modificados y las ubicaciones de las sentencias, incluidos los orígenes de las funciones auxiliares tras la expansión en línea.

Los controles del entorno de prueba son:

| Acción | Propósito |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
|`actor(alias[, account[, seed]])` |Registrar un actor de prueba determinista o identificado explícitamente. |
|`caller(account)` |Seleccione el llamador inicial; se acepta un alias de actor. |
|`register_account(account)` |Sembrar una identidad de cuenta canónica. |
| `register_account_alias(alias, account[, dataspace])` | Vincular un alias a la cuenta y crear su cuenta de prueba si es necesario. |
|`register_domain(domain)` |Sembrar un dominio.|
|`register_asset_definition(asset_definition[, mintability])` |Sembrar una definición de activo. |
|`set_balance(account, asset_definition, amount)` |Financiar una cuenta en el entorno de prueba.|
|`set_account_metadata(account, key, value)` |Sembrar metadatos de cuenta. |
|`grant_permission([account,] permission)` |Conceder un permiso del libro mayor a la cuenta o al llamador inicial. |
|`grant_seiyaku_permission(account, permission)` |Conceder un permiso declarado de la instancia objetivo. |
|`grant_seiyaku_lifecycle_permission(account, hook)` |Conceder acceso a un gancho de ciclo de vida declarado. |
|`grant_seiyaku_effect_permission(permission)` |Dar al sujeto del contrato objetivo un permiso del libro mayor. |
| `grant_seiyaku_transfer_effect_permission(account, asset_definition[, dataspace])` | Permitir que el sujeto objetivo transfiera ese saldo de activo; omite `dataspace` para el saldo global. |
|`state_set(path, value)` |Sembrar un valor duradero codificado en la instancia objetivo. |
|`upgrade_from("previous.to")` |Validar el estado anterior sembrado y preparar el objetivo actual como código de reemplazo. |
| `vrf_epoch_seed(epoch, seed)` | Sembrar la semilla VRF de 32 bytes de una época exacta; las épocas sin semilla siguen ausentes. |
|`public_input(name, value)` |Proporcione un sobre codificado de entrada pública. |

Para una prueba de migración, siembre los valores escalares anteriores antes de `upgrade_from` y capture el artefacto completo anterior en el inventario de código fuente de la prueba. Después, llame a `kaizen` en el código de reemplazo. Los esquemas almacenados incompatibles se rechazan; las migraciones fallidas conservan la transición pendiente y revierten sus efectos, de modo que la prueba puede comprobar un reintento corregido.

## Los cambios duraderos y los diagnósticos {#durable-changes-and-diagnostics}

Reemplazar el código conserva el estado almacenado. La comprobación de actualización rechaza los campos almacenados eliminados o con un tipo cambiado. Los mapas recién añadidos empiezan vacíos; el estado escalar recién añadido requiere `kaizen` y un valor inicializado válido antes de que la migración pueda completarse. Una migración fallida mantiene la transición pendiente para un reintento. Compruebe un reemplazo con respecto al artefacto completo anterior antes del despliegue:

```sh
koto build --upgrade-from previous.to counter.ko
```

El compilador informa de un código de diagnóstico con su rango en el código fuente y una corrección cuando existe una disponible. Use `koto explain CODE` para obtener una explicación. Los diagnósticos LSP, las comprobaciones de la línea de comandos y la compilación de pruebas comparten el compilador.

Los fallos en tiempo de ejecución incluyen un tipo de fallo cerrado, el hash de código, la identidad del punto de entrada y la posición de ejecución. Un mapa de código fuente correspondiente resuelve un desplazamiento de instrucción a su ubicación en el código fuente. Los fallos anidados conservan la ubicación del contrato de origen. Los rechazos nominales de la aplicación permanecen separados de los fallos de la VM.

La referencia normativa es la [especificación del lenguaje Kotodama V1](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/kotodama_grammar.md) fijada; `koto --help` y `koto <command> --help` enumeran todas las opciones. Continúe con los [paquetes de Musubi](./musubi.md), el [tutorial de determinismo y aleatoriedad](./randomness.md) y el [ciclo de vida de los contratos inteligentes](../../blockchain/smart-contracts.md).
