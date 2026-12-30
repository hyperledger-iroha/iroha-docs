---
translation_locale: es
translation_source: /blockchain/executor.md
translation_source_hash: e7bcad33772d6aa1efdb225a6a09b69c5affed858f621e28ca5d9b6a6b433c3e
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Ejecutor y política de permisos {#executor-and-permission-policy}

El ejecutor decide qué puede hacer cada cuenta. Comprueba cada instrucción de una transacción, y cada consulta, antes de que el libro mayor la ejecute. Si se rechaza una sola instrucción, se rechaza toda la transacción.

En esta página se muestra cómo funciona una operación protegida, cómo elegir entre una concesión y un ejecutor nuevo, y qué revisar antes de sustituir el ejecutor. Para conocer el modelo de permisos en sí, lee primero [Permisos](/es/blockchain/permissions.md).

## Cómo funciona una operación protegida {#how-a-protected-operation-works}

Supongamos que Bob quiere cambiar los metadatos de la cuenta de Alice:

1. Bob firma una transacción con una instrucción `SetKeyValue` para la cuenta de Alice.
2. El ejecutor ve que Bob no es el propietario de la cuenta. Busca el permiso `CanModifyAccountMetadata` con la cuenta de Alice en su carga útil.
3. Bob no lo tiene, ni directamente ni a través de un rol. El ejecutor rechaza la transacción y no cambia nada.
4. Alice firma una instrucción `Grant` que concede este permiso a Bob. Puede hacerlo porque es la propietaria del objeto que indica el permiso.
5. Bob vuelve a enviar su transacción. El ejecutor encuentra el permiso y permite la transacción.
6. Alice puede retirar el permiso con `Revoke` en cualquier momento.

Ningún paso cambió el ejecutor. Alice solo cambió quién tiene un permiso. La receta [Permisos y roles](/es/cookbook/permissions-and-roles.md) realiza estos pasos con la CLI y con Rust.

## Elegir el cambio más pequeño {#choose-the-smallest-change}

Empieza por la primera fila de esta tabla y detente en la primera que cubra tu necesidad:

| Quieres | Usa | Quién decide |
| --- | --- | --- |
| Permitir que una cuenta haga una cosa más | `Grant` con un token de permiso | El propietario del objeto o un titular del token |
| Dar el mismo acceso a varias cuentas | Un [rol](/es/blockchain/permissions.md#permission-groups-roles) | Un titular de `CanManageRoles` |
| Exigir que varias personas intervengan en una acción | Una [cuenta multifirma](/es/cookbook/multisig.md) que tenga el permiso | Los miembros, por quórum |
| Añadir tu propia regla a tu propia aplicación | Un [contrato](#let-a-contract-manage-access) con su propio permiso | El propietario del contrato |
| Establecer un límite para un activo | Una [política del activo](/es/blockchain/assets.md) | El propietario de la definición de activo |
| Cambiar lo que permite toda la red | [Un ejecutor nuevo](#replace-the-executor) | Un titular de `CanUpgradeExecutor` |

Basta con una concesión cuando la regla ya existe y solo cambia la lista de cuentas. Basta con un contrato cuando la regla es nueva, pero se aplica solo a las llamadas a ese contrato. Necesitas un ejecutor nuevo solo cuando la red debe rechazar o permitir instrucciones de otra manera para todos.

## Dejar que un contrato gestione el acceso {#let-a-contract-manage-access}

Un contrato puede definir sus propios permisos y concederlos. En este ejemplo, cualquiera puede unirse a un club, pero solo los miembros pueden entrar:

<<< @/public/examples/contracts/club.ko{kotodama}

Aquí actúan dos cuentas, y cada una necesita su propio derecho:

- **La cuenta que llama.** `authorize(Member)` hace que la red compruebe que esta cuenta tiene el permiso `Member` del contrato. Sin él, la función no se ejecuta.
- **El contrato.** Los cambios en el libro mayor los hace la cuenta propia del contrato, no la cuenta que llama. Para conceder `Member`, la cuenta del contrato debe tener a su vez `Member`. El propietario del contrato se lo concede una vez después del despliegue.

`Member` es válido solo para este contrato. No da acceso a activos, cuentas ni otros contratos, por lo que un error en el contrato no puede debilitar las reglas de la red. Para la concesión en sí, consulta [Contratos inteligentes](/es/blockchain/smart-contracts.md).

## Sustituir el ejecutor {#replace-the-executor}

Una red empieza con el ejecutor integrado. Forma parte de `iroha3d` y comprueba cada instrucción según los [tokens de permiso](/es/reference/permissions.md). En el génesis, `"executor": null` lo selecciona.

Un ejecutor propio es un programa para la Iroha Virtual Machine (IVM). Puede estar en el génesis, o una cuenta con `CanUpgradeExecutor` puede instalarlo más tarde con la instrucción `Upgrade`.

::: danger Tu programa sustituye las comprobaciones de permisos integradas

Después de una actualización, el nodo pregunta solo a tu programa si una instrucción está permitida. Las comprobaciones integradas de `CanTransferAsset`, `CanModifyAccountMetadata` y la mayoría de los demás tokens ya no se ejecutan. Un programa que siempre responde «sí» permite que cualquier cuenta haga casi de todo, incluso mover los activos de otros.

El archivo `defaults/executor.to` del repositorio de Iroha es un programa de ese tipo. Existe para pruebas. No lo instales nunca en una red que contenga activos de valor.

:::

Algunas reglas forman parte del nodo y siguen activas con cualquier ejecutor:

- las reglas de propiedad de los depósitos en garantía y de los bloqueos de activos
- la autorización de los despliegues de contratos y de los permisos de contrato
- las comprobaciones de privacidad de los alias de cuenta y de las consultas protegidas. Tu programa puede rechazar más consultas, pero no puede permitir una consulta que el nodo rechaza

### Qué recibe el programa {#what-the-program-receives}

El nodo ejecuta un único programa con tres fines: comprobar una instrucción, comprobar una consulta e instalar el propio programa.

| Fin | Entrada | Resultado esperado |
| --- | --- | --- |
| Comprobar una instrucción | El firmante, la cabecera del último bloque, la instrucción | Permitida, o rechazada con un motivo |
| Comprobar una consulta | El firmante, la cabecera del último bloque, la consulta | Permitida, o rechazada con un motivo |
| Instalación | El firmante, la cabecera del bloque actual | Un modelo de datos nuevo opcional, o rechazada |

El programa no tiene acceso al libro mayor. No puede leer saldos, roles ni los permisos de una cuenta. Por tanto, no puede comprobar los tokens de permiso como lo hace el ejecutor integrado. Es adecuado para reglas que dependen solo del firmante y del contenido de la instrucción, como «solo estas cuentas pueden registrar activos».

El programa también debe respetar los [límites del ejecutor](/es/reference/genesis.md) definidos en la cadena: `fuel`, `memory` y `execution_depth`. Un programa que usa demasiado combustible rechaza la instrucción con `TooComplex`.

::: info Estado actual de las herramientas

Iroha todavía no tiene un compilador ni un SDK para ejecutores completos. Kotodama crea contratos, no ejecutores. Debes producir por tu cuenta el bytecode de IVM y sus entradas y salidas en formato Norito. Por eso, la mayoría de las redes deberían conservar el ejecutor integrado y usar contratos para sus propias reglas.

:::

### Instalarlo {#install-it}

Examina primero los permisos, los parámetros y las instrucciones actuales:

```bash
iroha --config ./localnet/client.toml ops executor data-model
```

Después, instala el programa nuevo con una cuenta que tenga `CanUpgradeExecutor`:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ops executor upgrade --path ./executor.to
```

Este comando no espera el resultado. Termina sin error aunque la red rechace la actualización. Comprueba el resultado con el hash que muestra:

```bash
iroha --config ./localnet/client.toml tx status --hash '<HASH>'
iroha --config ./localnet/client.toml tx get --hash '<HASH>'
```

`tx status` muestra `Applied` después de una actualización correcta y `Rejected` después de una rechazada. `tx get` también muestra el motivo.

La actualización es una sola transacción. Si la instalación falla, el ejecutor anterior sigue activo. La red rechaza la actualización en estos casos:

- El firmante no tiene `CanUpgradeExecutor`. Este permiso solo se puede conceder en el génesis, así que decide quién lo recibe antes de crear la red.
- Un depósito en garantía, un bloqueo de activos o un compromiso similar sigue abierto. Debe terminar según las reglas que aceptaron sus partes.
- El bytecode no es válido, usa demasiados recursos o rechaza su propia instalación.

### Riesgos {#risks}

| Riesgo | Qué hacer |
| --- | --- |
| El programa nuevo permite demasiado | Prueba todos los tipos de instrucción con una cuenta que no tenga ningún derecho |
| El programa nuevo rechaza demasiado, incluido el siguiente `Upgrade` | Prueba una segunda actualización en una red de pruebas. Si nadie puede actualizar, no podrás corregir las reglas en la cadena |
| Las aplicaciones dejan de funcionar porque ha cambiado una instrucción o un token | Compara el modelo de datos de antes y de después, y avisa a los equipos de las aplicaciones |
| Una sola clave robada cambia las reglas de la red | Concede `CanUpgradeExecutor` solo a una cuenta multifirma |
| Los validadores no coinciden en un resultado | El programa debe dar la misma respuesta en todos los nodos. No dependas nunca de la hora local ni de valores aleatorios |

No hay ninguna instrucción para volver al ejecutor integrado. Trata la actualización como un cambio que no puedes deshacer.

## Revisar un cambio de política {#review-a-policy-change}

Usa la misma revisión para un rol nuevo, un permiso de contrato y un ejecutor nuevo:

1. **Escribe la regla en una frase.** Indica la cuenta, la operación y el objeto.
2. **Elige el cambio más pequeño** de la tabla anterior.
3. **Pide a otra persona que lo revise.** Quien revisa recibe el código fuente, no solo el bytecode, lo compila de nuevo y compara los hashes.
4. **Prueba ambos casos en una [red local](/es/get-started/launch-iroha.md).** Demuestra que la cuenta prevista puede realizar la operación y que se rechaza a otra cuenta. Prueba también las operaciones que ya existían.
5. **Apruébalo con varios firmantes.** Registra el hash que aprobaron.
6. **Lee el resultado en la cadena** después del cambio y repite la prueba del paso 4 con una cuenta que deba ser rechazada.
7. **Vigila los eventos.** Suscríbete a los [eventos del ejecutor, de los roles y de los permisos](/es/blockchain/filters.md) para que nadie pueda cambiar la política sin que se note.

## Páginas relacionadas {#related-pages}

- [Permisos](/es/blockchain/permissions.md) — tokens, roles y quién puede concederlos
- [Referencia de tokens de permiso](/es/reference/permissions.md) — todos los tokens y su carga útil
- [Referencia de instrucciones](/es/reference/instructions.md#availability) — qué instrucciones permite el ejecutor integrado
- [Gobernanza](/es/blockchain/governance.md) — cómo aprueba una red los cambios
- [Permisos y roles](/es/cookbook/permissions-and-roles.md) — una receta con comandos
