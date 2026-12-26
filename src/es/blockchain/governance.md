---
translation_locale: es
translation_source: /blockchain/governance.md
translation_source_hash: 551988642c78fe80b3a3043b161244e9d4433d05db5258d7a66195a315e93996
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Gobernanza y actualizaciones del entorno de ejecución {#governance-and-runtime-upgrades}

La gobernanza es la forma en que una red de Iroha cambia sus propias reglas: sus parámetros, sus contratos desplegados, sus validadores y las definiciones del entorno de ejecución que ejecutan las transacciones. Cada cambio es una transacción firmada ordinaria que el libro mayor comprueba y registra. En esta página se explica quién puede hacer cada tipo de cambio y cómo enviarlo, seguirlo y prepararse para él.

Iroha tiene dos modelos. Cuál se aplica depende del modo de consenso del bloque génesis firmado:

| Red | Quién decide | Herramienta principal |
| --- | --- | --- |
| Prueba de participación nominada (NPoS), como SORA Nexus | El Parlamento de SORA: grupos de ciudadanos elegidos por sorteo | Propuestas tipadas e intentos del Parlamento |
| Con permisos, como una red autoalojada | Las cuentas en las que confía el génesis | Tokens de permiso, roles y cuentas multifirma |

El Parlamento necesita la baliza aleatoria que solo produce el consenso NPoS. Una red con permisos rechaza un intento del Parlamento cuando alguien trata de crearlo. Si ejecutas tu propia red con permisos, empieza por [Gobernar una red con permisos](#governing-a-permissioned-network).

::: warning Estado de la versión

El proceso del Parlamento que se describe en esta página está implementado y se puede ejercitar en una red de pruebas. Sus votaciones privadas no están cualificadas para decisiones vinculantes en una red principal de producción, y en esta versión ninguna votación del Parlamento admitida puede aprobar el despliegue de un contrato.

:::

## Parlamento de SORA {#sora-parliament}

El Parlamento de SORA decide por sorteo: en lugar de elegir representantes, el libro mayor sortea pequeños grupos de ciudadanos para cada decisión. Varios órganos revisan una propuesta en un orden fijo. Después, un jurado vota en privado. Si la aprueba, el libro mayor aplica exactamente el cambio que se propuso. Nadie firma una transacción de promulgación aparte.

### Ciudadanos {#citizens}

Un ciudadano es una cuenta que ha depositado como fianza el activo de gobernanza. Solo los ciudadanos pueden ser sorteados para un órgano del Parlamento, y la mayoría de las propuestas necesitan como autor a un ciudadano con fianza.

- `RegisterCitizen { owner, amount }` deposita como fianza los fondos del propietario. El propietario debe firmar, y el importe debe alcanzar `gov.citizenship_bond_amount`. Una llamada posterior puede aumentar la fianza, pero no reducirla.
- `UnregisterCitizen` devuelve la fianza y pone fin a la ciudadanía. El libro mayor lo rechaza mientras un intento o una votación activos todavía necesiten a ese ciudadano.

Una fianza mayor no mejora las probabilidades de salir sorteado ni añade peso al voto. El registro admite como máximo 65 536 ciudadanos.

### Propuestas {#proposals}

Cada propuesta es de uno de estos tipos. El tipo decide qué órganos deben revisarla.

| Propuesta | Qué cambia | Quién puede enviarla |
| --- | --- | --- |
| Despliegue de contrato | Despliega un artefacto de contrato exacto | Titular de `CanProposeContractDeployment` para esa dirección de contrato |
| Ciclo de vida de contrato | Activa, desactiva o transfiere un contrato sujeto a la gobernanza | El propietario del contrato, o un ciudadano con fianza cuando el Parlamento es propietario del contrato o tiene el control delegado |
| Suspensión de emergencia de contrato | Detiene un contrato durante un período de 1 a 3600 bloques | Ciudadano con fianza |
| Actualización del entorno de ejecución | Programa o cancela un [conjunto de cambios del entorno de ejecución](#live-runtime-upgrades) | Titular de `CanProposeRuntimeChangeSet` |
| Ruta SCCP | Cambia una ruta entre cadenas | Ciudadano con fianza, o titular de `CanProposeSccpRouteGovernance` |
| Política de comisiones de validación | Define la tabla de comisiones de pago de la red | Ciudadano con fianza |
| Reparto de comisiones de validación | Define cómo las comisiones recaudadas se convierten en recompensas para los validadores | Ciudadano con fianza |
| Proveedor de SoraFS | Cambia la autoridad de los proveedores de almacenamiento | Ciudadano con fianza |
| Disparador de datos global | Concede permiso para un disparador de datos en toda la red | Ciudadano con fianza |

Una suspensión de emergencia también exige una retrospectiva: una acción posterior sobre el ciclo de vida del contrato que cierra la suspensión.

El libro mayor también define un tipo de propuesta para cambios en el registro de paquetes de Musubi. En esta versión, ninguna instrucción envía una propuesta de ese tipo.

### Órganos {#bodies}

La etiqueta JSON es el nombre que usan la CLI y Torii.

| Órgano | Etiqueta JSON | Qué hace | Tamaño predeterminado |
| --- | --- | --- | --- |
| Comité de Reglas | `rules-committee` | Comprueba la propuesta contra el reglamento | 50 |
| Consejo de Agenda | `agenda-council` | Programa las propuestas admitidas | 150 |
| Panel de Interés | `interest-panel` | Revisa la materia de la propuesta | 12 |
| Panel de Revisión | `review-panel` | Revisa los efectos en las distintas materias | 150 |
| Consejo de Coordinación | `coordination-council` | Concilia el expediente de revisión | 150 |
| Comité de Política Monetaria | `mpc-committee` | Revisa los efectos monetarios | 50 |
| Autoridad de Mercados Financieros | `fma-committee` | Revisa los efectos en los mercados y entre cadenas | 50 |
| Comité de Supervisión | `oversight-committee` | Vigila los plazos y eleva los problemas | 50 |
| Jurado de Políticas | `policy-jury` | Vota la propuesta | 500 |
| Jurado de Confirmación | `confirmation-jury` | Vuelve a votar cuando el primer resultado es ajustado | 1000 |

Los tamaños son objetivos, no mínimos. Cuando hay menos ciudadanos elegibles, el órgano es más pequeño. Un jurado necesita al menos tres ciudadanos elegibles para que una votación privada pueda ocultar los votos individuales.

No todas las propuestas pasan por todos los órganos:

| Tipo de propuesta | Órganos, en orden |
| --- | --- |
| Despliegue, ciclo de vida o suspensión de emergencia de contrato | Reglas, Agenda, Interés, Revisión, Supervisión, Jurado de Políticas |
| Actualización del entorno de ejecución, Musubi, proveedor de SoraFS o disparador de datos global | Reglas, Agenda, Interés, Revisión, Coordinación, Supervisión, Jurado de Políticas |
| Ruta SCCP | Reglas, Agenda, Interés, Revisión, Coordinación, FMA, Supervisión, Jurado de Políticas |
| Política o reparto de comisiones de validación | Reglas, Agenda, Interés, Revisión, Coordinación, MPC, FMA, Supervisión, Jurado de Políticas |

### Cómo se convierte en ley una propuesta {#how-a-proposal-becomes-law}

<FlowScene name="governance">

1. El autor envía una propuesta tipada.
2. Un pulso de la baliza aleatoria sortea a la vez a los miembros de todos los órganos.
3. Los órganos revisores examinan la propuesta en un orden fijo.
4. El Jurado de Políticas vota en una votación privada.
5. El libro mayor certifica el resultado y aplica el cambio tras un plazo fijo.

</FlowScene>

Un intento de gobernanza es un recorrido de una propuesta por sus órganos. Pasa por estas etapas:

1. **Proponer.** El autor envía la propuesta tipada. El libro mayor deriva su identificador del contenido, así que una propuesta idéntica siempre tiene el mismo identificador.
2. **Crear un intento.** Una cuenta con `CanManageParliament` envía `CreateParliamentGovernanceAttemptV1`. El libro mayor deriva el nivel de riesgo, la lista de órganos y el estado que la propuesta espera cambiar.
3. **Congelar los candidatos.** El libro mayor registra a todos los ciudadanos elegibles y se compromete con un pulso futuro de la baliza aleatoria. El plazo es de al menos `gov.parliament_sortition_pulse_delay_blocks` (4 de forma predeterminada), así que nadie conoce el sorteo cuando se congela la lista.
4. **Sortear.** Cuando se confirma ese pulso, un único sorteo selecciona a la vez a los miembros y suplentes de todos los órganos necesarios.
5. **Invitar.** Cada ciudadano sorteado acepta o rechaza en un plazo de `gov.parliament_invitation_phase_blocks` (3600 de forma predeterminada). Los suplentes ocupan los escaños vacíos. Si no se puede formar ninguna lista de miembros, un administrador puede solicitar un nuevo sorteo.
6. **Deliberar.** Cada órgano revisor pasa por las fases de orientación, evidencia, preguntas, respuestas, deliberación y reflexión. Aprueba cuando los miembros que ocupan dos tercios de sus escaños originales avalan el mismo resultado.
7. **Votar.** El Jurado de Políticas vota en una [votación privada](#private-jury-ballots). Un resultado demasiado ajustado pasa a un Jurado de Confirmación formado por otros ciudadanos.
8. **Certificar.** El libro mayor construye un certificado de gobernanza a partir de las decisiones registradas.
9. **Promulgar.** Exactamente `gov.min_enactment_delay` bloques después de la certificación (20 de forma predeterminada), el libro mayor aplica el cambio antes de ejecutar las transacciones de ese bloque.

El estado final es uno de los siguientes:

| Estado | Significado |
| --- | --- |
| `Enacted` | El cambio se aplicó |
| `Rejected` | Un órgano o un jurado no aprobó la propuesta |
| `Superseded` | Otro cambio sustituyó el estado que esperaba la propuesta |
| `ExecutionFailed` | El cambio no se pudo aplicar y no dejó ningún efecto parcial |

Un intento rechazado no elimina su propuesta. Un intento nuevo usa el número de intento siguiente, con un máximo de 16 reintentos.

### Reglas de decisión {#decision-rules}

- Los **órganos revisores** necesitan `ceil(2 × seats / 3)` avales coincidentes. Las ausencias no reducen ese número.
- Los **jurados** necesitan papeletas de al menos dos tercios de los escaños originales. Las abstenciones cuentan para ese quórum. La propuesta se aprueba cuando los votos a favor superan a los votos en contra.
- Los **resultados ajustados** pasan al Jurado de Confirmación. Un resultado es ajustado cuando la diferencia entre los votos a favor y en contra es inferior al 5% de la suma de ambos.
- Las **propuestas de emergencia** necesitan votos a favor de dos tercios de todos los escaños del Jurado de Políticas, no solo la mayoría de las papeletas.

Por ejemplo, un Jurado de Políticas de 9 escaños necesita 6 papeletas. Con 4 votos a favor, 2 en contra y 1 abstención, la propuesta se aprueba. Con 3 a favor, 3 en contra y 1 abstención, no se aprueba.

### Votación privada del jurado {#private-jury-ballots}

Los miembros del jurado votan con un protocolo de votación anónima con plazos:

1. Los miembros del jurado que ocupan un escaño registran claves de votación.
2. El libro mayor congela el conjunto de miembros del jurado que todavía pueden participar.
3. Cada miembro del jurado envía un voto enmascarado con una prueba de que codifica exactamente una opción. La máscara oculta la opción.
4. A una altura de bloque congelada, los validadores publican una firma de umbral. Esta abre solo los totales de votos a favor, votos en contra y abstenciones.

La votación oculta qué votó cada miembro del jurado. No oculta quién participó, y los totales exactos son públicos. Tampoco puede impedir que un miembro del jurado demuestre su voto a otra persona, así que no protege contra la compra de votos ni la coacción. Si el pulso de la baliza necesario no llega a la altura de publicación, o si terminan muy pocos miembros del jurado, la votación acaba sin resultado y se puede repetir.

### Seguir un intento y actuar sobre él {#follow-and-act-on-an-attempt}

Lee un intento o una propuesta con la CLI:

```bash
iroha app gov parliament get-attempt --governance-attempt-id <attempt-id>
iroha app gov proposal get --id <proposal-id>
```

Un ciudadano sorteado responde desde su propia cuenta:

```bash
# Accept or decline an invitation.
iroha app gov parliament respond-invitation \
  --governance-attempt-id <attempt-id> \
  --election-attempt-id <election-id> \
  --body policy-jury \
  --decision accept

# Endorse a reviewing body's result.
iroha app gov parliament endorse \
  --governance-attempt-id <attempt-id> \
  --body-instance-id <body-id> \
  --result-root <result-root>

# Record that you cannot take part.
iroha app gov parliament record-absence \
  --governance-attempt-id <attempt-id> \
  --body-instance-id <body-id> \
  --election-attempt-id <election-id>
```

Una cuenta con `CanManageParliament` usa `draft-attempt` y `draft-transition` para construir las instrucciones de administración. Muchas transiciones, como sellar una lista de miembros aceptada o notificar un plazo vencido, no necesitan ningún permiso. Cualquiera puede enviarlas, porque el propio libro mayor deriva el resultado.

Torii ofrece los mismos datos:

| Ruta | Uso |
| --- | --- |
| `GET /v1/gov/capabilities` | Tamaños configurados de los órganos, tipos de propuesta admitidos y ajustes de votación |
| `GET /v1/gov/proposals/{id}` | Una propuesta |
| `GET /v1/gov/parliament/attempts/{id}` | Un intento y su estado confirmado |
| `POST /v1/gov/citizens/draft` | Instrucción de ciudadanía sin firmar |
| `POST /v1/gov/parliament/attempts/draft` | Instrucción de creación de un intento sin firmar |
| `POST /v1/gov/parliament/transitions/draft` | Instrucción de transición sin firmar |

Estas rutas requieren una solicitud firmada por una cuenta. Las rutas de borrador devuelven instrucciones para que las firmes. No envían nada.

La gobernanza también emite [eventos de datos](/es/blockchain/events.md), entre ellos `ProposalSubmitted`, `ParliamentAttemptCreated`, `ParliamentLifecycleTransitionApplied`, `ProposalEnacted`, `ProposalRejected`, `CitizenRegistered` y `CitizenRevoked`.

### Espacios de nombres protegidos {#protected-namespaces}

El parámetro personalizado `gov_protected_namespaces` enumera las direcciones de contrato en las que solo puede desplegar el Parlamento. Una entrada es una de las siguientes:

- `*`, que protege todas las direcciones
- una dirección de contrato exacta
- `dataspace:<id>`, con el identificador decimal del espacio de datos
- un alias de espacio de datos, como `universal`

```bash
iroha app gov protected get
iroha app gov protected set --namespaces <entry>
iroha app gov protected clear
```

::: danger Comprueba antes los contratos desplegados

Proteger una dirección también impide las llamadas directas a un contrato que ya esté desplegado en ella, a menos que una propuesta promulgada indique su código actual. En esta versión ninguna votación admitida puede aprobar un despliegue, así que nadie podrá desplegar en una dirección protegida hasta que cambies la lista.

:::

### Ajustes de gobernanza {#governance-settings}

Los ajustes del Parlamento están en la sección `[gov]` de la configuración del nodo y forman parte de la configuración de consenso, así que todos los validadores deben usar los mismos valores. Entre los valores predeterminados están:

| Ajuste | Valor predeterminado | Significado |
| --- | --- | --- |
| `citizenship_bond_amount` | `150` | Fianza mínima de ciudadanía |
| `min_enactment_delay` | `20` | Bloques entre la certificación y la promulgación |
| `parliament_alternate_size` | `21` | Suplentes sorteados para cada órgano |
| `parliament_sortition_pulse_delay_blocks` | `4` | Espera mínima antes del sorteo |
| `parliament_invitation_phase_blocks` | `3600` | Plazo para responder a una invitación |
| `parliament_public_finding_phase_blocks` | `3600` | Plazo para avalar el resultado de un órgano revisor |

La red de pruebas Taira reemplaza muchos de ellos. Por ejemplo, usa una fianza de ciudadanía de 1 000 000, un Jurado de Políticas de 9 miembros y un Jurado de Confirmación de 7.

## Parámetros sujetos a la gobernanza {#governed-parameters}

Los parámetros en la cadena controlan los límites de bloque, de transacción y de ejecución, las comisiones, el staking y el propio Parlamento. Una cuenta con `CanSetParameters` cambia uno con la instrucción `SetParameter`.

```bash
# Read every on-chain parameter.
iroha ledger parameter list all

# Set one parameter from JSON on standard input.
iroha ledger parameter set < parameter.json
```

Dos reglas protegen la red:

- **Los parámetros de consenso entran en vigor más tarde.** La mayoría de los valores enviados a la altura `h` se aplican a partir de la altura `h + 2`, de modo que los validadores los acuerdan antes de usarlos. La cadencia de bloques y la duración de la época quedan fijadas en el génesis.
- **Algunos parámetros están reservados.** Solo una propuesta promulgada del Parlamento puede cambiar la política de comisiones de validación. `SetParameter` la rechaza, incluso desde una cuenta con `CanSetParameters`.

Consulta la [Referencia del génesis](/es/reference/genesis.md) para conocer los parámetros que define el génesis.

## Actualizaciones en caliente del entorno de ejecución {#live-runtime-upgrades}

El entorno de ejecución es el conjunto de definiciones que ejecutan las transacciones: instrucciones, consultas, permisos, llamadas al sistema de los contratos y formatos de almacenamiento. El génesis confirma la primera selección de definiciones. Una actualización en caliente cambia esa selección a una altura de bloque acordada, sin detener la cadena ni iniciar una nueva.

Las definiciones nuevas se distribuyen en una versión del nodo, pero permanecen inactivas. Un conjunto de cambios las activa. Así se separan dos pasos: los operadores instalan el software cuando les conviene, y la red decide cuándo cambia su comportamiento.

### Etapas de un conjunto de cambios {#stages-of-a-change-set}

<FlowScene name="runtimeUpgrade">

1. El Parlamento aprueba el conjunto de cambios y el libro mayor lo programa para una altura.
2. Los operadores instalan una versión del nodo que contiene las definiciones nuevas. Estas permanecen inactivas.
3. Cada validador firma que su versión admite el cambio.
4. El libro mayor activa el cambio al comienzo de un bloque. Si falta algún validador cuando termina la ventana de compatibilidad, el cambio caduca.

</FlowScene>

1. **Preparar el borrador.** Un nodo redacta el borrador del conjunto de cambios a partir de las adiciones de su propia versión y de la selección actual de la red.
2. **Proponer.** Una cuenta con `CanProposeRuntimeChangeSet` lo envía al Parlamento.
3. **Programar.** Cuando el Parlamento promulga la propuesta, el libro mayor registra el conjunto de cambios como `Scheduled` para una altura futura. La red debe tener confirmado un parámetro `runtime_upgrade_policy_v1`, que define el plazo de aviso. El aviso predeterminado es de al menos 3600 bloques y 14 días, o 30 días para un cambio que desactiva algo.
4. **Atestar.** Cada validador instala una versión que admite el cambio y firma una atestación.
5. **Activar o caducar.** A partir de la altura programada, el libro mayor activa el conjunto de cambios al comienzo de un bloque en cuanto todos los validadores del comité han firmado su atestación. Si eso no ocurre dentro de la ventana de compatibilidad (10 800 bloques de forma predeterminada), el conjunto de cambios caduca y no cambia nada.

Un conjunto de cambios termina como `Activated`, `Lapsed` o `Cancelled`. El Parlamento puede cancelarlo mientras todavía está programado.

Un nodo cuya versión no admite una definición activada se detiene en lugar de ejecutar bloques de forma incorrecta. Instala una versión compatible y reinícialo para continuar.

### Comandos de operador {#operator-commands}

Estos comandos leen el estado del nodo con una clave de operador. Pon la opción de la clave antes de `ops`:

```bash
# Show the current selection, the committee, and every change set.
iroha --operator-private-key-file <absolute-path> ops runtime upgrade list

# Check whether this node's release supports the current and next selection.
iroha --operator-private-key-file <absolute-path> ops runtime release

# Sign this validator's support for a scheduled change set.
iroha --operator-private-key-file <absolute-path> ops runtime upgrade attest \
  --id <change-set-id>
```

Para preparar una propuesta, redacta el borrador del conjunto de cambios y después envíalo:

```bash
iroha --operator-private-key-file <absolute-path> ops runtime upgrade draft \
  --addition <module> \
  --effective-height <height> \
  --qualification <evidence-digest-hex>

iroha ops runtime upgrade propose --file change-set.json
```

`iroha ops runtime upgrade cancel --id <change-set-id>` propone retirar un conjunto de cambios programado. Si la red tiene confirmada una política de procedencia, reúne las firmas de los firmantes de versiones de confianza con `iroha ops runtime upgrade endorse` y pasa cada una a `propose` con `--endorsement`.

### Contención de emergencia {#emergency-containment}

Si una definición del entorno de ejecución es peligrosa, un panel de emergencia puede restringirla sin esperar a una actualización completa. El panel es una lista confirmada de miembros con un umbral de al menos dos tercios. Cada miembro firma la misma solicitud de contención, y el libro mayor acepta la solicitud cuando hay suficientes firmas recientes.

La contención tiene límites. No puede dirigirse a instrucciones de gobernanza ni de parámetros, y cada restricción vence al final de su plazo a menos que un conjunto de cambios la haga permanente. Usa `iroha ops runtime contain list` para ver las contenciones registradas.

## Gobernar una red con permisos {#governing-a-permissioned-network}

Una red con permisos no tiene baliza, así que no puede tener un Parlamento. Tampoco puede programar los conjuntos de cambios aprobados por el Parlamento que se describen más arriba. En su lugar, el génesis concede permisos administrativos a las cuentas que elijas.

| Tarea | Permiso | Instrucción o comando |
| --- | --- | --- |
| Cambiar parámetros en la cadena | `CanSetParameters` | `SetParameter`, `iroha ledger parameter set` |
| Añadir o eliminar nodos | `CanManagePeers` | `RegisterPeerWithPop`, `Unregister<Peer>`, `iroha ledger peer` |
| Administrar claves de validador | `CanManageConsensusKeys` | Instrucciones de claves de consenso |
| Administrar roles | `CanManageRoles` | `Register<Role>`, `Grant`, `Revoke` |
| Sustituir el ejecutor | `CanUpgradeExecutor` | `Upgrade`, `iroha ops executor upgrade` |

Un buen diseño inicial tiene tres partes:

1. **Crea una cuenta de gobernanza con varios firmantes.** Una [cuenta multifirma](/es/cookbook/multisig.md) necesita un umbral de aprobaciones antes de que un cambio entre en vigor. Así, ninguna persona puede cambiar la red por sí sola.
2. **Concede los permisos administrativos a esa cuenta en el génesis.** No los concedas a cuentas de aplicaciones ni de operadores.
3. **Acuerda el proceso fuera de la cadena.** Decide quién propone, quién revisa y cuánto tiempo tienen los participantes para objetar. Registra la referencia de la decisión en los metadatos de la transacción.

Por ejemplo, un consorcio de cinco bancos puede crear una cuenta multifirma con un firmante por banco y un umbral de cuatro. Para admitir un sexto validador, un banco propone el registro del nodo y otros tres lo aprueban.

Para pasar a una nueva versión del nodo que ejecuta la misma selección del entorno de ejecución, sustituye los binarios validador por validador. Antes de hacerlo, ejecuta `iroha3d --check-replay` con la nueva versión contra una copia del almacenamiento de un nodo detenido. Así se confirma que la versión reproduce tu cadena existente.

El [ejecutor](/es/blockchain/permissions.md) decide qué instrucciones se permiten. Sustituirlo con `Upgrade` cambia la autorización de toda la red, así que protege `CanUpgradeExecutor` con el mismo rigor que la clave del génesis.

## Referéndums independientes {#standalone-referenda}

Torii y la CLI también admiten referéndums fuera del Parlamento, por ejemplo `iroha app gov vote` e `iroha app gov referendum get`. Los votantes bloquean el activo de gobernanza durante cierto número de bloques, y un bloqueo más largo da más peso. Un referéndum independiente es consultivo: su resultado no puede aprobar una propuesta tipada ni producir un certificado de gobernanza. El ejecutor integrado no permite ninguna instrucción que abra uno, así que estos comandos solo son útiles en una red cuyo propio ejecutor lo permita.

## Temas relacionados {#related-topics}

- [Validadores y staking](/es/blockchain/staking.md)
- [Consenso](/es/blockchain/consensus.md)
- [Permisos](/es/blockchain/permissions.md)
- [Tokens de permiso](/es/reference/permissions.md)
- [Especificación de la API de gobernanza](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/governance_api.md)
- [Especificación de las actualizaciones del entorno de ejecución](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/runtime_upgrades.md)
