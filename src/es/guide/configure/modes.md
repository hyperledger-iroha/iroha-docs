---
translation_locale: es
translation_source: /guide/configure/modes.md
translation_source_hash: 2bb65481ee6ad963026f24e24e51df0a7f68323b29b3ee4286827066dff1752f
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Blockchains públicas y privadas {#public-and-private-blockchains}

Iroha puede funcionar con distintas configuraciones. Como administrador de tu propia red, decides qué ejecutor y qué política de permisos determinan si se acepta una transacción.

Los perfiles habituales son las redes _privadas_ con permisos y las redes _públicas_, más abiertas. Ambos se configuran mediante el estado del génesis y la política del ejecutor, no con binarios de nodo distintos.

A continuación se resumen las principales diferencias entre estos dos casos de uso.

## Permisos {#permissions}

En una blockchain _pública_, la mayoría de las cuentas tiene el mismo conjunto de permisos. En una blockchain _privada_, cada cuenta recibe solo sus permisos explícitos.

::: info

Para más detalles, consulta la [sección dedicada a los permisos](/es/blockchain/permissions.md).

:::

## Nodos {#peers}

Una blockchain _pública_ suele funcionar en modo `npos`, en el que las elecciones escogen los validadores entre candidatos con stake. Una blockchain _privada_ suele funcionar en modo `permissioned`, en el que los validadores indicados en el génesis permanecen fijos.

::: info

Para más detalles, consulta [Gestión de nodos](peer-management.md).

:::

## Registrar cuentas {#registering-accounts}

Según cómo decidas configurar tu [bloque génesis (`genesis.json`)](genesis.md), el proceso de registro de una cuenta puede seguir uno de dos caminos. Para entender por qué, hablemos primero de los permisos.

El ejecutor seleccionado define qué comprobaciones de permisos se aplican. Puedes conceder en el génesis los [tokens de permiso](/es/blockchain/permissions.md) predeterminados para dar forma a una red privada gestionada por administradores o a una red más abierta. Una vez activos esos permisos, el proceso de registro de cuentas es distinto.

Las políticas de registro públicas y privadas suelen ser distintas:

- Una política de registro _pública_ acepta registros de cuentas de cualquier usuario que cumpla los requisitos[^1]. El ejecutor predeterminado funciona así: cualquier cuenta registrada que pueda pagar la comisión de la transacción puede registrar otra cuenta.

- Una política de registro _privada_ puede autorizar a una sola cuenta o a un solo contrato inteligente a enviar registros. Una política personalizada puede limitar el registro a un intervalo de tiempo. También puede exigir que quien envía el registro gaste un token cuyo suministro es fijo porque ninguna autoridad tiene permiso para acuñar más.

Una instrucción `Register<Account>` siempre procede de una cuenta que ya existe. Para restringir quién puede enviarla, instala un ejecutor personalizado.

::: info

Los modos público y privado son decisiones de política del ejecutor y del génesis. Ambos usan el mismo binario de nodo. Revisa el ejecutor seleccionado y los permisos del génesis antes de poner en marcha una red abierta.

:::

Consulta la sección sobre [instrucciones](/es/blockchain/instructions.md#un-register) para obtener más detalles sobre las instrucciones `Register<Account>`.

[^1]: `Register<Account>` crea el estado del libro mayor de un `AccountId` canónico y sin dominio; el enrutamiento de dominios y los alias se gestionan por separado.
