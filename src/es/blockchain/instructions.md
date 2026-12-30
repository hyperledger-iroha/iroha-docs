---
translation_locale: es
translation_source: /blockchain/instructions.md
translation_source_hash: 6253ae73576c5407b17489a45e726988133f585ed2bb1dfa12b9c1c7c999747f
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Instrucciones especiales de Iroha {#iroha-special-instructions}

[`iroha` · `iroha3d` · `kagami`](/es/reference/binaries.md)

Cuando hablamos de [cómo funciona Iroha](/es/blockchain/iroha-explained), dijimos que las instrucciones especiales de Iroha (ISI) cambian el estado mundial. Los contratos inteligentes lo cambian mediante las mismas instrucciones. Si has leído las guías de este tutorial para cada lenguaje, ya has visto un par de instrucciones: `Register<Account>` y `Mint<Quantity, Asset>`.

En esta página se explican las instrucciones que usan la mayoría de las aplicaciones. La [referencia de instrucciones](/es/reference/instructions.md) enumera todas las instrucciones e indica cuáles acepta una red de forma predeterminada.

| Instrucción | Descripción |
| --------------------------------------------------------- | ------------------------------------------------ |
| [Registrar y anular el registro](#un-register) | Asigna un ID a una entidad nueva en la blockchain. |
| [Mint/Burn](#mint-burn) | Acuña o quema activos numéricos o repeticiones de disparadores. |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | Actualiza los metadatos de objetos de la blockchain. |
| [SetParameter](#setparameter) | Define un parámetro de toda la cadena. |
| [Grant/Revoke](#grant-revoke) | Concede o retira permisos y roles. |
| [Transfer](#transfer) | Transfiere la propiedad o el valor de un activo. |
| [Depósito en garantía nativo y bloqueos de activos](#native-escrow-and-asset-locks) | Bloquea activos numéricos en la custodia del protocolo. |
| [Instrucciones financieras](#financial-instructions) | Liquidar operaciones, gestionar bonos y repos, fijar límites. |
| [Liquidación privada atómica](#atomic-private-settlement) | Administra pools confidenciales y paquetes atómicos. |
| [ExecuteTrigger](#executetrigger) | Ejecuta disparadores. |
| [Log/Custom/Upgrade](#other-instructions) | Registra, amplía o actualiza el comportamiento del entorno de ejecución. |

Empecemos con un resumen de las instrucciones especiales de Iroha: para qué objetos se puede invocar cada instrucción y qué instrucciones están disponibles para cada objeto.

## Resumen {#summary}

Para cada instrucción se indica una lista de los objetos sobre los que se puede ejecutar. Por ejemplo, las variantes de transferencia abarcan los objetos del libro mayor que pueden tener propietario y los activos numéricos, mientras que la acuñación abarca los activos numéricos y las repeticiones de disparadores.

Algunas instrucciones exigen que se especifique un destino. Por ejemplo, si transfieres activos, siempre debes indicar a qué cuenta los transfieres. En cambio, cuando registras algo, solo necesitas el objeto que quieres registrar.

| Instrucción | Objetos | Destino |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------- |
| [EnsureAlias](#ensurealias) | configuración ordinaria de dominios, alias de espacios de datos y alias de cuentas | |
| [Registrar y anular el registro](#un-register) | cuentas, definiciones de activos, NFT, roles, disparadores, nodos; eliminación de dominios | |
| [Mint/Burn](#mint-burn) | activos numéricos, repeticiones de disparadores | cuentas o disparadores |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | objetos que tienen [metadatos](./metadata.md): dominios, cuentas, definiciones de activos, NFT, RWA, disparadores | |
| [SetParameter](#setparameter) | parámetros de la cadena | |
| [Grant/Revoke](#grant-revoke) | [roles, tokens de permiso](/es/blockchain/permissions.md) | cuentas o roles |
| [Transfer](#transfer) | dominios, definiciones de activos, activos numéricos, NFT | cuentas |
| [Depósito en garantía nativo y bloqueos de activos](#native-escrow-and-asset-locks) | depósitos en garantía de activos numéricos, bloqueos de activos, depósitos en garantía condicionales | compradores, destinos o repartos de disputas |
| [Instrucciones financieras](#financial-instructions) | tramos de liquidación, bonos, acuerdos de repo, controles de transferencia de activos | cuentas |
| [Liquidación privada atómica](#atomic-private-settlement) | pools confidenciales limitados a una ruta, rotaciones de política, paquetes finalizados y marcas de aborto | |
| [ExecuteTrigger](#executetrigger) | disparadores | |
| [Log/Custom/Upgrade](#other-instructions) | registros, cargas útiles específicas del ejecutor, actualizaciones del ejecutor | |

También se pueden ver las ISI de otra manera, según el objeto del libro mayor al que afectan:

| Objetivo | Instrucciones |
| ---------------- | ------------------------------------------------------------------------------------------------------------ |
| Cuenta | registrar y dar de baja cuentas, recibir activos, actualizar los metadatos de la cuenta, conceder y revocar permisos y roles |
| Dominio | asegurar la configuración del dominio, dar de baja dominios, transferir la propiedad del dominio, actualizar los metadatos del dominio |
| Definición de activo | registrar y dar de baja definiciones, transferir la propiedad, actualizar metadatos |
| Activo | acuñar y quemar cantidades numéricas, transferir cantidades numéricas |
| Depósito en garantía | abrir, aceptar, marcar el pago como enviado, liberar, cancelar, disputar, resolver, atestar, disponer de fondos o hacer vencer registros de custodia nativa |
| NFT | registrar y dar de baja NFT, transferir la propiedad, actualizar metadatos |
| RWA | registrar lotes, transferir cantidades, retener y liberar, congelar y descongelar, canjear, combinar, actualizar metadatos y controles |
| Disparador | registrar y dar de baja, acuñar y quemar repeticiones del disparador, ejecutar el disparador, actualizar sus metadatos |
| Mundo | registrar y dar de baja nodos y roles, definir parámetros, actualizar el ejecutor |

## Ejemplos de la CLI {#cli-examples}

Los ejemplos de esta página usan el binario `iroha` y la configuración del cliente de una [red local](/es/get-started/launch-iroha.md):

```bash
iroha --config ./localnet/client.toml --fee-payer authority <command>
```

Todo comando que envía una transacción necesita `--fee-payer`. El valor `authority` significa que la cuenta firmante paga la comisión. Sustituye los marcadores siguientes por valores de tu red:

```bash
export ALICE="<ALICE_ACCOUNT_I105>"
export BOB="<BOB_ACCOUNT_I105>"
export ASSET_DEF="<ASSET_DEFINITION_BASE58>"
export PEER_KEY="<BLS_PUBLIC_KEY_MULTIHASH>"
export PEER_POP="<PROOF_OF_POSSESSION_HEX>"
```

Para ejecutar los ejemplos en la red de pruebas pública Taira, usa una configuración del cliente para Taira y reclama primero XOR de prueba. Consulta [Obtener XOR de la red de pruebas en Taira](/es/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira).

## EnsureAlias {#ensurealias}

`EnsureAlias` crea dominios y sus arrendamientos de Sora Name Service (SNS). Vincula de forma declarativa el espacio de datos, el propietario, el plazo del arrendamiento y la protección de la cotización exactos, y después crea o repara de forma atómica todo el estado necesario. Usa el endpoint autenticado `POST /v1/aliases/setup/plan` o el flujo de trabajo equivalente de la CLI:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./domain.intent.json \
  --plan-file ./domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./domain.plan.json
```

La intención y el plan no contienen secretos, pero el paso de aplicación firma y envía una transacción ordinaria con la cuenta configurada. Un plan está vinculado a su red, su autoridad, su punto de anclaje en el estado actual y su plazo límite; nunca lo reutilices en otra red.

## Registrar y anular el registro {#un-register}

El registro y la baja son las instrucciones que se usan para asignar un ID a una entidad nueva en la blockchain.

Todo lo que se puede registrar es a la vez `Registrable` e `Identifiable`, pero no todo lo que es `Identifiable` es `Registrable`. La mayoría de los objetos se registran directamente, pero en algunos casos la representación en la blockchain contiene muchos más datos. Por motivos de seguridad y rendimiento, para esas estructuras de datos usamos constructores (por ejemplo, `NewAccount`), y el registro de nodos tiene una instrucción específica con prueba de posesión. Como norma general, todo lo que se puede registrar también se puede dar de baja, pero no es una regla estricta.

Puedes registrar cuentas, definiciones de activos, NFT, nodos, roles y disparadores. La configuración de dominios usa `EnsureAlias`; la carga útil directa `Register::Domain` está reservada para el génesis y la inicialización. El registro de nodos usa `RegisterPeerWithPop`, que incluye una prueba de posesión de la clave del nodo. Consulta nuestras [convenciones de nombres](/es/reference/naming.md) para conocer las restricciones que se aplican a los nombres de las entidades.

Los lotes de RWA se crean con la instrucción específica `RegisterRwa`. No existe una instrucción `UnregisterRwa`; usa `RedeemRwa` para retirar la cantidad representada. El ejecutor predeterminado rechaza las instrucciones de RWA, así que la red debe instalar un ejecutor que las admita. Consulta [Activos del mundo real](/es/blockchain/rwas.md).

::: info

Cualquier cuenta registrada puede registrar otra cuenta. Iroha también puede crear una cuenta cuando esta recibe un activo por primera vez. La política de admisión de cuentas de la red decide si lo hace, cuántas cuentas puede crear una transacción y qué comisión se aplica. Consulta [Cuentas](/es/blockchain/accounts.md).

:::

::: info

Para añadir un nodo que no formaba parte del conjunto original de nodos de confianza, regístralo.

:::

Usa la guía de tu lenguaje para registrar objetos de la blockchain:

| Lenguaje | Guía |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| CLI | Usa la [Iroha CLI](/es/get-started/operate-iroha-via-cli.md) para configurar dominios y registrar cuentas y activos. |
| Rust | Usa el [tutorial de Rust](/es/guide/tutorials/rust.md). |
| Kotlin/Java | Usa el [tutorial de Kotlin/Java](/es/guide/tutorials/kotlin-java.md). |
| Python | Usa el [tutorial de Python](/es/guide/tutorials/python.md). |
| JavaScript/TypeScript | Usa el [tutorial de JavaScript/TypeScript](/es/guide/tutorials/javascript.md). |

Planifica y aplica la configuración ordinaria del dominio, y después da de baja el dominio cuando ya no haga falta:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain unregister --id docs.universal
```

Registrar y dar de baja cuentas. Para dar de baja a `BOB`, el firmante necesita `CanUnregisterAccount` para esa cuenta, permiso que `BOB` puede conceder; consulta [Registro y permisos](/es/blockchain/accounts.md#registration-and-permissions):

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account register --id "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  account unregister --id "$BOB"
```

Registrar y dar de baja definiciones de activos. Solo el propietario del dominio puede registrar una definición en él:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEF" \
  --domain docs.universal \
  --name docs_token \
  --alias docs_token#docs.universal \
  --scale 0

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition unregister --id "$ASSET_DEF"
```

Registra y da de baja NFT. El registro de un NFT lee su contenido JSON de la entrada estándar:

```bash
printf '{"kind":"badge","level":"intro"}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft register --id 'badge$docs.universal'

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft unregister --id 'badge$docs.universal'
```

Registra y da de baja roles:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role register --id operators

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role unregister --id operators
```

Registrar y dar de baja disparadores. El registro de un disparador necesita bytecode de IVM compilado o una lista de instrucciones serializada. En este ejemplo se construye una instrucción `Log` con la CLI y se pasa por la entrada estándar al registro del disparador. El disparador se activa cada hora, 24 veces:

```bash
iroha --config ./localnet/client.toml --emit-instructions \
  tx ping --log-level INFO --msg "hourly cleanup" |
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger register --id hourly_cleanup \
  --instructions-stdin \
  --repeats 24 \
  --filter time \
  --time-start 5m \
  --time-period-ms 3600000

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger unregister --id hourly_cleanup
```

Registrar y dar de baja nodos. El firmante necesita `CanManagePeers`, que solo el génesis puede conceder; una red local generada no lo incluye. Genera la clave BLS y la PoP con `kagami` si todavía no las tienes:

```bash
kagami keys --algorithm bls_normal --pop \
  --out-dir ./peer-key
PEER_KEY=$(tr -d '\n' < ./peer-key/public.key)
PEER_POP=$(tr -d '\n' < ./peer-key/pop.hex)

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer register --key "$PEER_KEY" --pop "$PEER_POP"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer unregister --key "$PEER_KEY"
```

## Acuñar y quemar {#mint-burn}

La acuñación y la quema pueden referirse a activos numéricos y a disparadores con un número limitado de repeticiones. La definición de activo establece cuántas veces se puede acuñar su activo: sin límite, una vez, un número fijo de veces o ninguna.

El propietario de la definición de activo puede acuñar para cualquier cuenta, igual que una cuenta que tenga un [permiso de acuñación](/es/reference/permissions.md). Pueden quemar el saldo la cuenta que lo tiene, el propietario de la definición o una cuenta con un permiso de quema. Las cantidades de activos no son negativas, así que nunca puedes tener `$-1.0` de un activo ni quemar una cantidad negativa para obtener una acuñación.

Usa la guía de tu lenguaje para acuñar activos de la blockchain:

- [CLI](/es/get-started/operate-iroha-via-cli.md)
- [Rust](/es/guide/tutorials/rust.md)
- [Kotlin/Java](/es/guide/tutorials/kotlin-java.md)
- [Python](/es/guide/tutorials/python.md)
- [JavaScript/TypeScript](/es/guide/tutorials/javascript.md)

Estos son ejemplos de quema de activos:

- [CLI](/es/get-started/operate-iroha-via-cli.md)
- [Rust](/es/guide/tutorials/rust.md)

Acuña y quema activos numéricos:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 100

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 10
```

Acuña y quema repeticiones de disparadores:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger mint --id hourly_cleanup --repetitions 5

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger burn --id hourly_cleanup --repetitions 1
```

## Transferir {#transfer}

Las transferencias mueven propiedad o valor entre cuentas. Las variantes genéricas de transferencia abarcan dominios, definiciones de activos, activos numéricos y NFT. El movimiento de cantidades de RWA usa las instrucciones específicas `TransferRwa` y `ForceTransferRwa`, que se describen en [Activos del mundo real](/es/blockchain/rwas.md).

Una cuenta puede transferir sus propios saldos. Para mover un saldo que tiene otra cuenta, necesita un [permiso de transferencia](/es/reference/permissions.md). Consulta un ejemplo de cómo transferir activos con la [CLI](/es/get-started/operate-iroha-via-cli.md) o con [Rust](/es/guide/tutorials/rust.md).

Transfiere activos numéricos:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --to "$BOB" \
  --quantity 25
```

Transfiere la propiedad de dominios, definiciones de activos y NFT:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain transfer --id docs.universal --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition transfer --id "$ASSET_DEF" --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft transfer --id 'badge$docs.universal' --from "$ALICE" --to "$BOB"
```

## Depósito en garantía nativo y bloqueos de activos {#native-escrow-and-asset-locks}

Las instrucciones nativas de depósito en garantía bloquean activos numéricos en una custodia del protocolo gestionada por el libro mayor. Se usan para liquidaciones de tipo mercado, bloqueos genéricos de activos y pagos condicionales.

El depósito en garantía de mercado usa `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow`, `OpenEscrowDispute` y `ResolveEscrowDispute`. Los bloqueos genéricos de activos usan `OpenAssetLock`, `DrawdownAssetLock`, `CancelAssetLock` y `ExpireAssetLock`. El depósito en garantía condicional usa `OpenConditionalEscrow`, `AttestEscrowCondition` y `ExpireConditionalEscrow`.

La CLI no tiene comandos tipados para estas ISI. Usa los constructores tipados del SDK o cargas útiles de instrucciones serializadas, y consulta [Depósito en garantía nativo de activos](/es/blockchain/escrow.md) para conocer los detalles del ciclo de vida, los permisos, las consultas, los eventos y los ejemplos en Rust.

## Instrucciones financieras {#financial-instructions}

Iroha tiene instrucciones nativas para flujos de trabajo financieros habituales:

- `DvpIsi`, `PvpIsi` y `SettleAtomic` intercambian varios saldos en un solo paso: o se mueven todos los tramos o no se mueve ninguno.
- `RepoIsi` y sus instrucciones asociadas abren, comprueban y cierran acuerdos de recompra.
- `RegisterBond` y sus instrucciones asociadas emiten un bono y pagan sus cupones y su amortización.
- `SetAssetTransferAvailability`, `SetAssetTransferControl` y `SetAssetHoldingLimit` permiten a un emisor de activos pausar las transferencias de una cuenta, limitar su importe saliente por día, semana o mes, o limitar su saldo.

Consulta [Instrumentos financieros](/es/blockchain/financial-instruments.md) para conocer el ciclo de vida y la autorización de cada una.

## Liquidación privada atómica {#atomic-private-settlement}

La familia de instrucciones de liquidación privada atómica, sujeta a la gobernanza, es independiente del Native AMX transparente. `ActivatePrivateSettlementPoolV1` establece un pool confidencial limitado a una ruta a partir de una proyección de gobernanza censurada y de compromisos de origen canónicos. `RegisterAtomicPrivateSettlementPrepareV1` bloquea el estado que usa un paquete preparado, antes de que los comités voten para confirmarlo. `FinalizeAtomicPrivateSettlementV1` aplica de forma atómica un paquete completo certificado por los comités, mientras que `AbortAtomicPrivateSettlementV1` publica solo la marca terminal pública autorizada por el patrocinador.

`RotatePrivateSettlementPoolPolicyV1` está restringida a la gobernanza de privacidad. Exige el resumen criptográfico exacto de la gobernanza actual, conserva la ruta, el pool, el compromiso de vinculación del activo, la frontera de estado, los conjuntos de protección contra repeticiones y los recibos finalizados, incrementa en uno la revisión pública y usa una época de clave de auditor más reciente. La rotación se activa a la altura en la que se incluye y no puede compartir esa altura con un recibo de la misma ruta y pool. El linaje público de revisiones hace que los recibos finalizados antes de la rotación sigan siendo válidos tras un reinicio, y la repetición exacta de un recibo de este tipo se rechaza sin modificar el estado. La rotación se rechaza mientras haya un paquete preparado registrado en el pool. Los operadores deben conservar las claves de descifrado antiguas para las cápsulas almacenadas, o bien someter a la gobernanza y probar el recifrado de las claves de las cápsulas antes de destruirlas.

Esta ruta no hace nada hasta que la gobernanza activa un pool de liquidación en cada espacio de datos, y no está cualificada para producción. Consulta [Ejecutar una liquidación privada atómica entre espacios de datos](/es/get-started/atomic-private-settlement) para conocer los requisitos de configuración, autoridad, auditoría, recuperación y publicación.

## Conceder y revocar {#grant-revoke}

Las instrucciones de concesión y revocación se usan para los [permisos y roles](permissions.md) de las cuentas.

`Grant` concede a una cuenta un único permiso o un grupo de permisos (un "rol"). La concesión sigue en vigor hasta que una instrucción `Revoke` la retira o hasta que se da de baja el objeto que indica el permiso. Concede los permisos con cuidado.

Concede y revoca un rol a una cuenta:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account role grant --id "$BOB" --role operators

iroha --config ./localnet/client.toml --fee-payer authority \
  account role revoke --id "$BOB" --role operators
```

Concede y revoca tokens de permiso. Los comandos de permisos leen un objeto de permiso de la entrada estándar:

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission grant --id "$BOB"

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission revoke --id "$BOB"
```

Concede y revoca permisos en un rol:

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission grant --id operators

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission revoke --id operators
```

## `SetKeyValue`/`RemoveKeyValue` {#setkeyvalue-removekeyvalue}

Estas instrucciones actualizan los [metadatos](/es/blockchain/metadata.md) de un objeto. Usa `SetKeyValue` para insertar o sustituir una entrada de metadatos y `RemoveKeyValue` para eliminarla.

Los comandos `set` de metadatos leen el valor JSON de la entrada estándar:

```bash
printf '"production"' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta set --id docs.universal --key environment

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta remove --id docs.universal --key environment
```

El mismo patrón está disponible para cuentas, definiciones de activos, NFT, RWA y disparadores:

```bash
printf '{"display_name":"Alice"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ALICE" --key profile

printf '{"issuer":"docs"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition meta set --id "$ASSET_DEF" --key issuer

printf '{"color":"blue"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft meta set --id 'badge$docs.universal' --key traits

printf '{"owner":"ops"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  trigger meta set --id hourly_cleanup --key owner
```

## `SetParameter` {#setparameter}

`SetParameter` cambia los parámetros de toda la cadena que exponen el modelo de datos y el ejecutor activos.

Para establecer un parámetro, pasa un único objeto JSON de parámetro por la entrada estándar. El objeto indica el grupo de parámetros y un parámetro de ese grupo. Este ejemplo limita un bloque a 512 transacciones:

```bash
printf '{"Block":{"MaxTransactions":512}}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger parameter set
```

## `ExecuteTrigger` {#executetrigger}

Esta instrucción se usa para ejecutar [disparadores](./triggers.md).

Solo un disparador por llamada, que tiene un filtro `ExecuteTrigger`, puede ejecutarse de esta manera. Puedes pasar un objeto JSON como argumentos:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger execute my_trigger --args-json '{"amount":5}'

iroha --config ./localnet/client.toml \
  ledger events --timeout 30s trigger-execute
```

## Otras instrucciones {#other-instructions}

Iroha también expone instrucciones de más bajo nivel para la integración con el entorno de ejecución y el ejecutor:

- `Log`: emite una entrada de registro durante la ejecución
- `CustomInstruction`: transporta cargas útiles JSON específicas del ejecutor. El ejecutor predeterminado solo acepta sus propias cargas útiles multifirma.
- `Upgrade`: instala un [ejecutor](/es/blockchain/permissions.md#runtime-validators) compilado a bytecode de IVM. La cuenta necesita `CanUpgradeExecutor`.

Envía una instrucción `Log` con la utilidad ping:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --log-level INFO --msg "hello from docs"
```

Envía una instrucción personalizada para un ejecutor que hayas instalado como un `InstructionBox` serializado. La forma de la carga útil depende del ejecutor, así que genera la instrucción con el SDK correspondiente o con las herramientas del ejecutor:

```bash
printf '["<BASE64_CUSTOM_INSTRUCTION_BOX>"]\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  tx stdin
```

Actualiza el ejecutor a partir de un archivo de bytecode de IVM compilado:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ops executor upgrade --path ./target/ivm/executor.ivm
```
