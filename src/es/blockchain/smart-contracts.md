---
translation_locale: es
translation_source: /blockchain/smart-contracts.md
translation_source_hash: 40c15ec03014623f020cfd24cfaa42a381f60300eab90e18f51bac6d1046f20d
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# Contratos inteligentes {#smart-contracts}

Un contrato inteligente es un programa que se ejecuta en la Iroha Virtual Machine (IVM) y cambia el estado del libro mayor en una transacción. Puedes escribir uno en Kotodama, desplegarlo y llamar a sus funciones, que se denominan *puntos de entrada*. Para desplegar uno y llamarlo paso a paso, consulta [Crear y desplegar un contrato inteligente](/es/cookbook/smart-contracts.md).

<FlowScene name="contract">

1. Compilas el código fuente de Kotodama a bytecode de IVM.
2. Una transacción de despliegue almacena el bytecode en el libro mayor y le asigna una dirección.
3. Un cliente firma una transacción que llama a un punto de entrada en esa dirección.
4. Cada validador ejecuta el programa en la IVM y obtiene los mismos cambios de estado.
5. La llamada notifica eventos que las aplicaciones pueden seguir.

</FlowScene>

Una transacción contiene una carga útil `Executable`:

- `Executable::Instructions`: un conjunto ordenado de instrucciones especiales de Iroha
- `Executable::ContractCall`: una llamada por referencia a una instancia de contrato desplegada
- `Executable::Batch`: una combinación ordenada de instrucciones y llamadas a contratos que se completan o fallan juntas
- `Executable::Ivm`: bytecode de Iroha VM

El modelo de datos también define `Executable::IvmProved`, para bytecode con una prueba de sus salidas. Ninguna red lo acepta: Torii rechaza una transacción así con `PRTRY:PROVED_EXECUTION_UNAVAILABLE`.

Kotodama es el lenguaje de alto nivel de Iroha para contratos inteligentes. Un archivo fuente `.ko` se compila a bytecode de IVM determinista, que por convención se guarda como un artefacto `.to` para el despliegue. Kotodama solo tiene como destino la IVM. No genera código para RISC-V ni para WebAssembly.

Cada diagnóstico del compilador tiene un código estable, que se explica en la referencia de [diagnósticos de Kotodama](/es/reference/kotodama-diagnostics.md).

IVM es la única máquina virtual, y la versión 1 es la única interfaz binaria de aplicación (ABI). La ABI define las llamadas al sistema y los formatos de datos que puede usar un programa. Los nodos la comprueban cuando aceptan un programa y de nuevo cuando lo ejecutan.

## Trabajar con los registros {#working-with-records}

Mantenga cada entidad almacenada en un registro. Léala una vez en un enlace `var`, actualice sus campos y vuelva a almacenar el registro de forma explícita.

```kotodama
seiyaku Counters {
    permission CounterAdmin;

    struct Counter {
        int value,
    }

    state StateMap<Name, Counter> Values;
    error enum CounterError {
        Missing = 1,
        AlreadyExists = 2,
    }

    const int STEP = 1;

    fn add(int current, int step) -> int {
        return current + step;
    }

    kotoage fn create(Name id) authorize(CounterAdmin) {
        require(!Values.contains(key: id), CounterError::AlreadyExists);
        Values[id] = Counter { value: 0 };
    }

    kotoage fn increment(Name id) authorize(CounterAdmin) {
        var counter = Values.get(key: id).expect(CounterError::Missing);
        counter.value = add(current: counter.value, step: STEP);
        Values[id] = counter;
    }
}
```

`expect(CounterError::Missing)` rechaza un valor ausente con ese error. El campo de una entrada de mapa no se puede asignar en su lugar, por lo que `Values[id].value = ...` se rechaza; en su lugar, copie, modifique y almacene el registro. El permiso `CounterAdmin`, con alcance de instancia, protege ambas escrituras. La cuenta propietaria actual o un titular de ese permiso exacto puede concederlo a los llamadores como `CanUseContractPermission` con la dirección `contract` desplegada y `permission: "CounterAdmin"`.

## Cuándo usar contratos inteligentes {#when-to-use-smart-contracts}

Usa instrucciones normales cuando la transacción se pueda expresar directamente:

- registrar o dar de baja objetos
- acuñar, quemar o transferir activos
- actualizar metadatos
- conceder o revocar permisos
- ejecutar un disparador
- definir parámetros de la cadena

Usa un contrato inteligente cuando la transacción necesite lógica empaquetada que sería difícil de expresar como una secuencia estática de instrucciones, o cuando haya que llamar por referencia a una instancia de contrato desplegada.

## Ejecutables de IVM {#ivm-executables}

`Executable::Ivm` contiene bytecode de IVM sin procesar. Los nodos ejecutan ese bytecode dentro de los límites del entorno de ejecución configurados para la cadena. Mantén el bytecode pequeño y determinista; los contratos forman parte de la ejecución de transacciones y, por tanto, afectan al consenso.

Un programa compilado empieza con una cabecera de 48 bytes. En ella se indican la versión de la cabecera, los límites de ejecución, la versión de la ABI y el hash de la ABI para la que se compiló el programa.

<ByteLayout name="ivm">

1. Los primeros cuatro bytes forman `IVM` seguido de un byte cero.
2. La versión principal de la cabecera es `1`.
3. La versión secundaria de la cabecera es `1`.
4. El modo es `00`, o `01` para un programa que se ejecuta con una traza de conocimiento cero.
5. El límite de ciclos se aplica a una traza de conocimiento cero. En los demás programas es cero.
6. La versión de la ABI es `1`.
7. El hash de la ABI identifica el conjunto exacto de llamadas al sistema que espera el programa.

</ByteLayout>

Las instrucciones tienen 32 bits de ancho y usan 32 registros de propósito general de 64 bits. El registro `r0` siempre se lee como cero. Consulta la [especificación de la cabecera](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/ivm_header.md) y el [README de IVM](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/README.md).

Estos límites se aplican a cada ejecución. Una red puede cambiar los valores:

| Límite | Valor predeterminado |
| --- | --- |
| Gas | El límite de gas que el firmante fija en la transacción, dentro del límite de gas del bloque |
| Memoria | 1 MiB |
| Salida | 4096 elementos y 8 MiB |
| Tamaño del bytecode de un contrato desplegado | 16 MiB |

El gas mide el trabajo de un programa. Un programa que se queda sin gas se detiene, y se deshacen todos sus cambios.

## Llamadas al sistema de IVM {#ivm-syscalls}

El bytecode de IVM invoca al anfitrión mediante llamadas al sistema numeradas. Las llamadas al sistema de la versión 1 de la ABI que aparecen a continuación se generan a partir del código fuente fijado de Iroha.

::: details Llamadas al sistema de la versión 1 de la ABI

```generated-reference
ivm-syscalls
```

:::

## Llamadas a contratos desplegados {#deployed-contract-calls}

`Executable::ContractCall` invoca por dirección una instancia de contrato desplegada. Úsalo cuando el código del contrato se registra por separado y las transacciones deben llamarlo por referencia en lugar de llevar el bytecode cada vez. La llamada indica la dirección del contrato, el hash de código esperado, el punto de entrada y sus argumentos. Si el contrato tiene otro código en ese momento, la llamada falla.

La dirección de un contrato empieza por `irohac`. Se deriva del ID de la red, el espacio de datos, la cuenta que lo despliega y un número de despliegue, así que el mismo contrato tiene una dirección distinta en cada red.

Kotodama tiene cuatro clases de punto de entrada:

| Declaración | Propósito |
| --- | --- |
| `kotoage fn` (`言挙げ fn`) | Función pública que puede cambiar el estado |
| `view fn` | Función pública que solo lee el estado |
| `hajimari` (`始まり`) | Se ejecuta una vez después de la primera activación, para preparar el estado |
| `kaizen` (`改善`) | Se ejecuta una vez después de una actualización, para migrar el estado |

Cada función pública declara quién puede llamarla. `authorize(anyone)` admite todas las cuentas. `authorize(Name)` admite solo las cuentas que tienen el permiso `Name` del contrato. El propietario del contrato lo concede con [`CanUseContractPermission`](/es/reference/permissions.md).

## Ciclo de vida y propiedad del contrato {#contract-lifecycle-and-ownership}

Cada dirección desplegada conserva un registro `ContractLifecycleControlV1`, incluso mientras el contrato está inactivo. El registro contiene la procedencia inmutable del primer despliegue, el propietario actual y el pendiente, cualquier delegación revocable en el Parlamento, el hash del código activo, el hash del último código que estuvo activo, una revisión distinta de cero para comparar e intercambiar y cualquier suspensión de emergencia conservada. Un despliegue directo asigna como propietaria la cuenta que lo envía y la registra como origen del despliegue. Un despliegue del Parlamento asigna al Parlamento como propietario y registra su proponente, el ID del contenido de la propuesta y el ID del intento de gobernanza satisfactorio solo como procedencia.

Cualquier cuenta registrada puede registrar un artefacto de contrato y desplegarlo si paga las comisiones. La excepción son los espacios de nombres protegidos configurados: allí solo la vía certificada de despliegue del Parlamento puede crear el primer registro del ciclo de vida.

El propietario del ciclo de vida es una sola cuenta o el Parlamento. Para cambiar la propiedad entre cuentas se usa `OfferContractOwnership` y después `AcceptContractOwnership`, que envía el propietario pendiente; el propietario actual puede retirar con `CancelContractOwnershipOffer` una oferta que no se haya aceptado. La aceptación borra cualquier delegación en el Parlamento. No se puede eliminar una cuenta mientras sea propietaria de un contrato o figure como propietaria pendiente en una oferta abierta.

Una cuenta propietaria puede permitir que el Parlamento actualice, active o desactive el contrato, y revocar después esa delegación. La delegación nunca permite que el Parlamento transfiera la propiedad ni que cambie la propia delegación. Los cambios en contratos propiedad del Parlamento y la aceptación por parte del Parlamento se promulgan mediante efectos de gobernanza certificados.

Las instrucciones directas `ActivateContractInstance` y `DeactivateContractInstance` solo están disponibles para la cuenta propietaria actual. Deben llevar la `expected_revision` exacta del registro; las revisiones obsoletas o iguales a cero fallan de forma cerrada. La activación directa no puede crear un registro del ciclo de vida, y valida el artefacto registrado, el manifiesto y la ABI antes de cambiar `active_code_hash`. El código nuevo debe mantener legible el estado del contrato: no puede eliminar ni renombrar una clave de estado existente, ni cambiar su tipo. Si añade un valor único, debe tener un hook `kaizen` que establezca ese valor. La desactivación borra el hash del código activo, pero conserva la propiedad y la procedencia. Cada transición satisfactoria del ciclo de vida incrementa la revisión y emite el estado posterior completo.

La activación también puede dejar preparado un hook del ciclo de vida declarado en el manifiesto. Una primera activación cuyo manifiesto contiene un punto de entrada `EntryPointKind::Hajimari` (`hajimari`/`始まり`) prepara `Hajimari`. Volver a vincular una dirección activa a un código cuyo manifiesto contiene un punto de entrada `EntryPointKind::Kaizen` (`kaizen`/`改善`) prepara `Kaizen`. La vinculación cambia de inmediato, pero el contrato no está listo: se rechazan todas las llamadas `Kotoage` y `View` hasta que el hook preparado exacto se complete correctamente. También se rechaza otra activación mientras haya un hook pendiente.

Invoca el hook preparado con `Executable::ContractCall` en la misma dirección de contrato y con el nuevo hash de código, usando el punto de entrada exacto `hajimari` o `kaizen` y los argumentos que declara su manifiesto. Quien hace la llamada necesita el permiso `CanInvokeContractEntrypoint` para esa dirección y ese hook exactos. La cuenta propietaria del contrato puede concederlo, incluso a sí misma. La marca pendiente contiene un `transition_id` determinista, generado por el entorno de ejecución, y el nuevo `code_hash`; una marca `Kaizen` contiene además `previous_code_hash`. Los clientes no calculan ni envían `transition_id`. Un hook que se completa consume la marca de forma atómica, mientras que un hook que falla la deja pendiente para un reintento posterior.

Una propuesta del Parlamento de nivel Emergency solo puede imponer una suspensión mediante el proceso parlamentario completo y con votos a favor de al menos dos tercios de los escaños originales del Jurado de Políticas. La suspensión vincula la revisión actual, el hash del código y un resumen criptográfico del incidente distinto de cero, y dura 3600 bloques como máximo. Solo puede suspender las llamadas y la ejecución de disparadores: no se puede prorrogar ni puede cambiar el código, la propiedad o la delegación. Las llamadas y las ejecuciones de los disparadores correspondientes quedan bloqueadas desde la altura en que se impone hasta la altura de vencimiento, sin incluir esta última. El vencimiento restablece automáticamente la ejecución, pero no borra la suspensión. Después, una acción `CompleteEmergencyHoldRetrospective` certificada debe vincular los ID y el resumen criptográfico exactos de la suspensión, junto con una raíz de conclusiones distinta de cero, antes de que se borre el registro; no se puede imponer otra suspensión hasta que se complete esa retrospectiva.

Cuando la API de aplicaciones está habilitada, un cliente autenticado puede leer el estado conservado con `GET /v1/gov/contracts/{contract_address}`. Su campo `found` significa que existe un registro del ciclo de vida, no que la dirección tenga código activo en este momento.

## Recomendaciones operativas {#operational-guidance}

- Mantén los contratos deterministas. El comportamiento de un contrato no debe depender de la hora del reloj local, del estado del sistema de archivos del host, de llamadas de red ni de otros datos locales del nodo.
- Mantén compactas las cargas útiles. Un bytecode grande aumenta el tamaño de la transacción y el coste de propagación de los bloques.
- Prefiere las instrucciones tipadas para los cambios sencillos del libro mayor. Son más fáciles de auditar y más baratas de ejecutar.
- Trata la propiedad del contrato y los permisos de los hooks como controles operativos de alto riesgo. El propietario puede sustituir el código del contrato.

Consulta también:

- [Crear y desplegar un contrato inteligente](/es/cookbook/smart-contracts.md)
- [Instrucciones](/es/blockchain/instructions.md)
- [Disparadores](/es/blockchain/triggers.md)
- [Permisos](/es/blockchain/permissions.md)
- [Esquema del modelo de datos](/es/reference/data-model-schema.md)
