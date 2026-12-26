---
translation_locale: es
translation_source: /blockchain/smart-contracts.md
translation_source_hash: 8e9ef953467e1566f5fdac4714aabcea1189a3caebda11ed2f5104fcba53cbe1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-5+reviewed-delta
---
# Contratos Inteligentes {#smart-contracts}

Iroha las transacciones ejecutan `Executable` cargas útiles. El modelo de datos actual soporta:

- `Executable::Instructions`: un conjunto ordenado de operaciones de instrucción Iroha
- `Executable::ContractCall`: una llamada por referencia a una instancia de contrato implementada
- `Executable::Ivm`: Iroha VM código byte
- `Executable::IvmProved`: Iroha VM código byte con una superposición de instrucciones precomputada y compromisos de prueba

Kotodama es el lenguaje de contratos inteligentes de alto nivel de Iroha. Un archivo fuente `.ko` se compila en bytecode IVM determinista, almacenado convencionalmente como un artefacto `.to` para su implementación. Kotodama tiene como objetivo únicamente IVM. No tiene como objetivo RISC-V ni WebAssembly.

Cada diagnóstico del compilador tiene un código estable, que se explica en la referencia de [diagnósticos de Kotodama](/es/reference/kotodama-diagnostics.md).

La primera versión solo admite la versión 1 de ABI. La política de syscall y puntero-ABI es un contrato V1 incondicional aplicado por admisión y ejecución; no existe un modo alternativo de ejecución de software.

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

Utilice instrucciones normales cuando la transacción pueda expresarse directamente:

- registrar o cancelar el registro de objetos
- emitir, quemar o transferir activos
- actualizar metadatos
- conceder o revocar permisos
- ejecutar un desencadenador
- establecer parámetros en cadena

Usa un contrato inteligente cuando la transacción necesite lógica empaquetada que sea difícil de expresar como una secuencia de instrucciones estáticas, o cuando deba llamarse por referencia a una instancia de contrato desplegada.

## IVM Ejecutables {#ivm-executables}

`Executable::Ivm` contiene bytecode crudo IVM. Los nodos ejecutan ese bytecode dentro de los límites del tiempo de ejecución de software configurados para la cadena. Mantenga el bytecode pequeño y determinista; los contratos son parte de la ejecución de transacciones y, por lo tanto, afectan al consenso.

`Executable::IvmProved` está destinado a flujos que llevan prueba. Transporta:

- IVM código byte
- una superposición de instrucciones determinista
- un compromiso de eventos de ejecución
- un compromiso de política de gas

La prueba vincula la superposición con el bytecode ejecutado. Dependiendo de la política de la cadena de procesamiento, los validadores pueden verificar la prueba y reproducir la ejecución como una verificación de seguridad adicional.

## Llamadas al sistema de IVM {#ivm-syscalls}

El bytecode de IVM invoca al anfitrión mediante llamadas al sistema numeradas. Las llamadas al sistema de la versión 1 de la ABI que aparecen a continuación se generan a partir del código fuente fijado de Iroha.

::: details Llamadas al sistema de la versión 1 de la ABI

```generated-reference
ivm-syscalls
```

:::

## Llamadas a Contratos Desplegados {#deployed-contract-calls}

`Executable::ContractCall` invoca una instancia de contrato desplegado por dirección. Úselo cuando el código del contrato esté registrado por separado y las transacciones deban llamarlo por referencia en lugar de llevar el bytecode cada vez.

## Ciclo de vida y propiedad del contrato {#contract-lifecycle-and-ownership}

Cada dirección desplegada conserva un registro `ContractLifecycleControlV1`, incluso mientras el contrato está inactivo. El registro contiene la procedencia inmutable del primer despliegue, el propietario actual y el pendiente, cualquier delegación revocable al Parlamento, el hash criptográfico del código activo, una revisión de comparación e intercambio distinta de cero y cualquier retención de emergencia conservada. Un despliegue directo convierte a la cuenta que despliega en propietaria y la registra como origen del despliegue. Un despliegue del Parlamento convierte al Parlamento en propietario y registra como procedencia su proponente, el ID del contenido de la propuesta y el ID del intento de gobernanza exitoso.

Se rechaza el despliegue en bruto en un espacio de nombres protegido. Las direcciones de ese espacio solo se crean mediante la ruta certificada de despliegue del Parlamento.

El propietario del ciclo de vida es una cuenta o el Parlamento. Una cuenta propietaria usa `OfferContractOwnership` y puede retirar la oferta con `CancelContractOwnershipOffer`. El Parlamento, como propietario, usa las acciones certificadas `OfferOwnership` y `CancelOwnershipOffer`. Una cuenta pendiente acepta con `AcceptContractOwnership`, y el Parlamento pendiente acepta mediante la acción certificada `AcceptParliamentOwnership`. Aceptar una oferta elimina cualquier delegación al Parlamento. No se puede dar de baja el registro de una cuenta mientras sea propietaria de un contrato o sea la propietaria pendiente de una oferta en curso.

Una cuenta propietaria puede permitir que el Parlamento active o desactive el contrato y luego revocar esa delegación, pero la delegación nunca permite que el Parlamento transfiera la propiedad ni modifique la delegación. Los cambios en contratos propiedad del Parlamento y la aceptación por parte del Parlamento se ejecutan mediante efectos de gobernanza certificados.

Las instrucciones en bruto `ActivateContractInstance` y `DeactivateContractInstance` están disponibles solo para el propietario actual de la cuenta. Deben contener el `expected_revision` exacto del registro; las revisiones obsoletas o nulas fallan al cerrarse. La activación en bruto no puede crear un registro de ciclo de vida y valida el artefacto registrado, el manifiesto técnico y ABI antes de cambiar `active_code_hash`. La desactivación borra el hash criptográfico del código activo pero conserva la propiedad y la procedencia. Cada transición de ciclo de vida exitosa avanza la revisión y emite el estado completo posterior.

La activación también puede preparar un hook de ciclo de vida declarado en el manifiesto de la etapa uno. Una primera activación cuyo manifiesto técnico contiene un entrypoint `EntryPointKind::Hajimari` (`hajimari`/`始まり`) prepara `Hajimari`. Reasignar una dirección activa a un código cuyo manifiesto técnico contiene un punto de entrada `EntryPointKind::Kaizen` (`kaizen`/`改善`) etapas `Kaizen`. La asignación cambia inmediatamente, pero el contrato no está listo: cada llamada `Kotoage` y `View` es rechazada hasta que el hook en etapa exacta tenga éxito. Otra activación también es rechazada mientras un hook está pendiente.

Invoque el hook preparado con `Executable::ContractCall` en la misma dirección de contrato y con el nuevo hash criptográfico del código, usando exactamente el punto de entrada `hajimari` o `kaizen` y los argumentos declarados en su manifiesto. El llamador debe poseer el permiso `CanInvokeContractEntrypoint` con alcance de dirección y selector para ese hook; la propiedad por sí sola no autoriza la llamada. Pueden concederlo la cuenta propietaria actual del ciclo de vida, un titular de ese permiso exacto, un gestor de código de contratos inteligentes o el génesis. El marcador pendiente contiene un `transition_id` determinista generado por el tiempo de ejecución y el nuevo `code_hash`; un marcador `Kaizen` también contiene `previous_code_hash`. Los clientes no calculan ni envían `transition_id`. Un hook exitoso consume el marcador de forma atómica, mientras que un hook fallido lo deja pendiente para un reintento posterior.

Una propuesta del Parlamento de nivel de emergencia puede imponer una retención durante un máximo de 3,600 bloques cuando vincula la revisión actual, el hash criptográfico del código y un resumen criptográfico de incidente distinto de cero. Su certificado del Jurado de Políticas necesita votos a favor de al menos dos tercios de los escaños originales. La retención no cambia el código, la propiedad ni la delegación. Las llamadas directas y las respaldadas por desencadenadores se bloquean desde la altura de imposición hasta la altura de expiración, sin incluir esta última. La expiración restablece la ejecución, pero no borra la retención. Una acción certificada `CompleteEmergencyHoldRetrospective` debe vincular posteriormente los IDs exactos de las retenciones y el resumen criptográfico, además de una raíz de hallazgos distinta de cero, antes de que se borre el registro; no se puede imponer otra retención mientras esa retrospectiva siga pendiente.

Cuando la aplicación API está habilitada, lea el estado retenido con `GET /v1/gov/contracts/{contract_address}`. Su campo `found` significa que existe un registro de ciclo de vida, no que la dirección tenga actualmente código activo.

## Guía Operativa {#operational-guidance}

- Mantenga los contratos deterministas. El comportamiento del contrato no debe depender del tiempo local del reloj, del estado del sistema de archivos del host, de llamadas de red u otras entradas locales de pares.
- Mantenga los payloads compactos. Un bytecode grande aumenta el tamaño de la transacción y el costo de propagación del bloque.
- Prefiera instrucciones escritas para cambios simples en el libro mayor de la blockchain. Son más fáciles de auditar y más baratas de ejecutar.
- Trate las autorizaciones de actualización de contratos y registro como controles operativos de alto riesgo.

Véase también:

- [Instrucciones](/es/blockchain/instructions.md)
- [Desencadenantes](/es/blockchain/triggers.md)
- [Permisos](/es/blockchain/permissions.md)
- [Esquema del modelo de datos](/es/reference/data-model-schema.md)
