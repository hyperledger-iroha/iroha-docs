---
translation_locale: es
translation_source: /blockchain/fastpq.md
translation_source_hash: ae59df8ce2d7991d136985a0a2b653d72ddbf87c1e60bb8cd6a91ef09f7bee33
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# FASTPQ {#fastpq}

FASTPQ produce una prueba compacta de que los saldos de activos cambiaron exactamente como afirma un enunciado público. Quien tenga el enunciado puede comprobar la prueba sin volver a ejecutar las transacciones. La prueba usa solo funciones hash y aritmética de cuerpos finitos, así que no necesita una configuración de confianza.

FASTPQ es un complemento del consenso, no un sustituto. Las transacciones se ejecutan mediante ISI o IVM y alcanzan la finalidad mediante Sumeragi. Un artefacto verificado localmente no establece la autoridad de origen, la finalidad ni el permiso para gastar.

::: warning No apto para producción

El probador y el verificador están implementados, pero no han superado una revisión criptográfica independiente. No confíes en una prueba FASTPQ para proteger valor real.

:::

Hay dos tipos de artefacto:

| Artefacto | Prueba | Quién lo produce |
| -------- | -------------------------------------------------------------------------------- | --------------------------------------------------- |
| Ordinario | Las transferencias, acuñaciones, quemas y retiradas de activos de una entrada del libro mayor, en orden | Un nodo, en segundo plano, cuando el bloque ya es definitivo |
| AXT | Las transferencias de una transacción cruzada atómica (AXT), vinculadas a su contexto exacto | Una aplicación |

## API para desarrolladores {#developer-api}

Usa `fastpq_prover::offline_compact` para los artefactos canónicos de cantidad, ordinarios o AXT. El carril ordinario del nodo usa este mismo productor enmascarado y este mismo verificador acotado. Quien hace la llamada elige el enunciado y los límites de recursos; la implementación elige el circuito fijo, la transcripción, las máscaras y la geometría de la prueba.

Este ejemplo genera y comprueba un artefacto AXT:

```rust
use fastpq_prover::offline_compact::{
    ExpectedAxtContext, ExpectedStatement, ProvingLimits, VerificationLimits,
    prove_quantity_axt_artifact, verify_quantity_axt_artifact,
};
use iroha_allocation::{AllocationBudget, AllocationReservation};
use iroha_data_model::fastpq::FastpqPublicTransferStatementV1;

fn prove_and_check(
    authenticated_statement: &FastpqPublicTransferStatementV1,
    context: ExpectedAxtContext<'_>,
    budget: &AllocationBudget,
    reservation: &mut AllocationReservation,
) -> Result<Vec<u8>, Box<dyn std::error::Error>> {
    let expected = ExpectedStatement::from_statement(authenticated_statement)?;
    let limits = VerificationLimits::default();
    let bytes = prove_quantity_axt_artifact(
        authenticated_statement, expected, context,
        ProvingLimits::default(), limits, budget, reservation,
    )?;
    verify_quantity_axt_artifact(&bytes, expected, context, limits)?;
    Ok(bytes)
}
```

El productor verifica su propio resultado antes de devolverlo. Un verificador independiente deriva `ExpectedStatement::from_statement` de su propio enunciado autenticado, nunca del artefacto que se comprueba. El contexto AXT también procede de los datos autenticados de quien hace la llamada. `budget` y `reservation` limitan la memoria que el probador puede usar para el árbol de saldos.

Para un artefacto ordinario, usa `prove_quantity_ordinary_artifact` y `verify_quantity_ordinary_artifact`. Reciben `ExpectedExecutionEffects` en lugar de `ExpectedStatement`: el registro de origen de la entrada del libro mayor, que quien hace la llamada ha autenticado mediante la finalidad, y los resúmenes criptográficos esperados de sus efectos.

## Enunciado y autoridad {#statement-and-authority}

La verificación vincula el enunciado ordenado completo, las entradas públicas y la identidad del artefacto. El enunciado incluye el espacio de datos, el slot, las raíces de los saldos afectados, el contexto de permisos, el compromiso de la transacción y el compromiso del orden. Las raíces cubren el árbol de saldos afectados, no el estado mundial completo.

Los artefactos ordinarios cubren transferencias, acuñaciones, quemas y la retirada de un activo cuyo suministro es cero. Los artefactos AXT cubren solo transferencias. Ninguno prueba cambios de permisos ni actualizaciones de metadatos. Un contenedor opaco de metadatos no es una prueba de transferencia. La coherencia de AXT por sí sola no autoriza un gasto remoto; la aplicación que lo rodea debe exigir una finalidad de origen autenticada, la intención exacta, protección contra repeticiones y una gestión duradera de los gastos.

## Privacidad y verificación {#privacy-and-verification}

El productor enmascara las columnas privadas de la traza, los fragmentos del cociente y la composición con entropía criptográfica nueva. El verificador comprueba las aperturas autenticadas, la relación vinculada completa y FRI sin reconstruir el testigo privado. Esta construcción todavía necesita una revisión independiente de la solidez, de la ocultación y del modelo de oráculo aleatorio cuántico. Los valores del enunciado público siguen siendo públicos.

Cada prueba hija fija usa aritmética Goldilocks, desafíos en una extensión cuártica, compromisos de seis carriles, `65,536` filas de traza, `8,388,608` filas de evaluación y `77` consultas distintas. La traza comprometida tiene `301` columnas privadas; `41` columnas públicas se reconstruyen. Las aplicaciones no eligen estos parámetros.

## Recursos y hardware {#resources-and-hardware}

Generar la prueba es un trabajo síncrono y costoso. Ejecútalo en un proceso de trabajo y gestiona `ProvingError::Busy` con una cola acotada o una política de reintentos. La implementación admite un productor por proceso y construye los segmentos del paquete de forma secuencial.

Los límites predeterminados incluyen `524,288` bytes por prueba hija, `2 GiB` de carga útil de trabajo contabilizada por segmento y `2^42` unidades de trabajo estructural. Los artefactos completos, la decodificación y la preparación del origen tienen límites adicionales. Usa `quantity_artifact_resources` para planificar sin el testigo; el productor real comprueba su plan exacto de forma independiente. La carga útil contabilizada no es una medida de la memoria del proceso.

`ProvingLimits.digest_execution` usa la CPU de forma predeterminada. Al seleccionar explícitamente un dispositivo, su disponibilidad se comprueba antes del trabajo privado, y la operación falla en lugar de cambiar a otra opción sin avisar. La ruta de Metal acelera el cálculo masivo de hojas y los nodos padre inferiores del árbol de Merkle; no traslada toda la prueba a la GPU. Los kernels del dispositivo deben conservar el resultado de la CPU. La disponibilidad del hardware no equivale por sí sola a una cualificación.

## Cualificación {#qualification}

El repositorio de código fuente contiene una prueba hija completa que se reprodujo byte a byte en la CPU y con Metal, y que superó un verificador independiente. Las formas máximas de aplicación, el uso de recursos con varias pruebas hijas, la integración final con la red y la revisión criptográfica independiente siguen siendo trabajos de cualificación aparte.

Consulta la [especificación de la API y del protocolo](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/fastpq_deep_protocol_contract.md) y el [registro de validación vinculado al código fuente](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/fastpq_production_readiness.md) de la implementación. Que las comprobaciones locales se superen no demuestra que la implementación esté lista para publicarse.
