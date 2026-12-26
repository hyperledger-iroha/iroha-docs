---
translation_locale: es
translation_source: /blockchain/staking.md
translation_source_hash: 1af15a2641407c2bcb69633027fa7d7aa688fa6563a3f32e61393dbd319822a4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Validadores y staking {#validators-and-staking}

Los validadores son los nodos que proponen, comprueban y finalizan bloques. En una red con prueba de participación nominada (NPoS), las cuentas pueden optar a operar un validador si bloquean XOR. Otras cuentas pueden apoyar a un validador delegándole su propio XOR. En esta página se explica cómo unirse, cómo funcionan las elecciones y las recompensas, cómo retirar fondos y qué ocurre cuando un validador infringe las reglas.

Esta página trata las redes cuyo génesis firmado selecciona el consenso NPoS, como SORA Nexus. En una red con permisos, los administradores eligen los validadores y nadie deposita en stake. Consulta [Gobernar una red con permisos](/es/blockchain/governance.md#governing-a-permissioned-network) y [Gestión de nodos](/es/guide/configure/peer-management.md).

::: warning Estado de la versión

El registro, el staking, las elecciones, las recompensas financiadas y las penalizaciones están implementados. La rotación de validadores entre épocas todavía no está cualificada para redes de producción.

:::

## Términos {#terms}

| Término | Significado |
| --- | --- |
| Cuenta de validador | La cuenta propietaria de un registro de validador y de su stake propio |
| Identidad del nodo | La clave de consenso del nodo que vota por ese validador |
| Stake propio | XOR que la cuenta de validador deposita en stake para sí misma |
| Nominación | XOR que otra cuenta delega en un validador |
| Época | Un número fijo de bloques entre elecciones, 3600 de forma predeterminada |
| Comité | Los validadores que votan durante una época |
| Depósito en garantía | La cuenta del libro mayor que guarda el XOR en stake |
| Carril | Un carril de ejecución. El carril `0` es el carril global que elige el comité principal |

Todo el stake usa el activo XOR que el génesis fijó para la red. Los importes pueden tener hasta nueve decimales.

## Cómo funcionan las elecciones {#how-elections-work}

<EpochTimeline>

1. El comité actual vota durante la época `E`.
2. El último bloque de la época `E` congela las candidaturas y selecciona el comité siguiente.
3. Durante la época `E + 1`, los validadores seleccionados preparan sus claves.
4. Si todos están listos, votan desde el comienzo de la época `E + 2`. Si no, continúa el comité actual.

</EpochTimeline>

Una elección dura dos épocas, para que los nuevos validadores puedan preparar sus claves antes de votar. En una elección al final de la época `E`:

1. **Congelar las candidaturas.** En el último bloque de la época `E`, el libro mayor lee los validadores registrados del estado anterior a ese bloque.
2. **Filtrar.** Un candidato permanece en la selección si su registro cubre toda la época de destino, su clave y su prueba de posesión son válidas y su stake propio alcanza `min_self_bond`.
3. **Clasificar.** El libro mayor asigna a cada candidato restante una posición a partir de un hash de la red, la época, una semilla aleatoria y la identidad del nodo. La semilla procede de la baliza aleatoria de umbral de la red.
4. **Seleccionar.** Los candidatos mejor clasificados forman el comité siguiente, hasta `max_validators`. El tamaño del comité siempre es `3f + 1`: 4, 7, 10, y así sucesivamente, hasta 31.
5. **Preparar.** Durante la época `E + 1`, los validadores seleccionados crean sus claves compartidas de la baliza y prueban que las tienen.
6. **Activar o mantener.** Al final de la época `E + 1`, el comité actual certifica el resultado. Si todos los validadores seleccionados están listos, el comité nuevo vota en la época `E + 2`. Si falta alguno, continúa el comité actual.

El stake permite que un validador sea elegible. No compra votos adicionales ni mejores probabilidades: todos los candidatos elegibles tienen la misma oportunidad, y cada miembro del comité tiene un voto.

Por ejemplo, supón que hay 12 candidatos elegibles y que `max_validators` es 31. El libro mayor selecciona 10, porque 10 es el tamaño `3f + 1` más grande que pueden completar 12 candidatos.

Un validador que no presentó a tiempo su prueba de preparación recibe el estado `AwaitingReadiness`. Las nuevas elecciones lo omiten hasta que su propietario renueva el registro con `iroha app staking rebind`.

## Convertirse en validador {#become-a-validator}

Necesitas un nodo sincronizado, su clave privada de consenso y una cuenta de validador con suficiente XOR para el stake propio y las comisiones.

### 1. Preparar un plan {#_1-prepare-a-plan}

Cada pago de staking necesita un plan monetario: un archivo pequeño que fija las cuentas, el importe y la altura de vencimiento exactos. Lo firmas junto con la transacción, así que el libro mayor rechaza el pago si ha cambiado alguno de esos datos. Escribe tu solicitud en un archivo:

```json
{
  "lane_id": 0,
  "valid_for_blocks": 600,
  "operation": {
    "kind": "Registration",
    "value": {
      "validator": "<validator-account-id>",
      "peer_id": "<peer-id>",
      "amount": "25000",
      "candidate": true
    }
  }
}
```

Después, pide el plan a un nodo:

```bash
iroha --config validator.toml app staking prepare --request intent.json
```

La respuesta incluye el bloque observado, tu saldo y el plan. Compruébalos y guarda el objeto `plan.value` como `candidate-plan.json`. Este comando solo lee el libro mayor.

`valid_for_blocks` puede ser una época como máximo. Los demás tipos de operación son `Bond`, `FinalizeUnbond` y `ClaimRewards`.

### 2. Registrarse {#_2-register}

```bash
iroha --config validator.toml --fee-payer authority \
  app staking register-candidate \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --peer-id "$PEER_ID" \
  --initial-stake 25000 \
  --network-id "$NETWORK_ID" \
  --activation-height "$ACTIVATION_HEIGHT" \
  --delegation-limit-xor 100000 \
  --operator-commission-bps 500 \
  --peer-private-key-file /run/iroha/peer.key \
  --monetary-plan candidate-plan.json
```

La altura de activación debe coincidir con la del plan. El archivo de clave debe indicarse con una ruta absoluta a un archivo que solo tú puedas leer (modo `0600`). El comando firma el registro con la clave del nodo, así que nadie puede registrar tu nodo sin tu consentimiento.

`--delegation-limit-xor` y `--operator-commission-bps` fijan tus condiciones de delegación. El límite es el máximo para todas las nominaciones juntas. La comisión es tu parte de las recompensas antes de pagar a quienes depositaron en stake, en centésimas de punto porcentual, así que `500` es el 5%. Estas condiciones permanecen fijas durante el registro. Omite ambas opciones para no aceptar nominaciones.

### 3. Prepararse para el comité {#_3-prepare-for-the-committee}

Tu registro empieza como `PendingActivation` y pasa a `Active` en la altura de activación. Cuando una elección te selecciona, tu nodo debe participar en la ceremonia de claves durante la época siguiente. Sigue el progreso con:

```bash
iroha app nexus public-lane validators --lane 0 --summary
iroha app nexus public-lane committee-status --target-epoch <epoch>
```

Envía tus credenciales y tu prueba de preparación con `iroha app nexus public-lane committee-submit --file operation.json`. Para un comité que empieza en la altura `H`, haz que tus credenciales entren en un bloque a más tardar en `H - 3` y tu prueba de preparación a más tardar en `H - 2`.

### Estados del validador {#validator-statuses}

| Estado | Significado |
| --- | --- |
| `PendingActivation` | Registrado, a la espera de la altura de activación |
| `Active` | Elegible para la elección |
| `AwaitingReadiness` | No presentó una prueba de preparación y debe renovar |
| `Exiting` | En proceso de salida, a la espera del momento de liberación |
| `Exited` | El momento de liberación ha pasado y no queda ninguna obligación en el comité |
| `Slashed` | Penalizado y excluido de las nuevas elecciones |

## Delegar en un validador {#delegate-to-a-validator}

Primero, lee las condiciones del validador:

```bash
iroha app nexus public-lane validators --lane 0
```

Prepara un plan `Bond` y después firma la nominación con las mismas condiciones que registró el validador:

```bash
iroha --config staker.toml --fee-payer authority app staking bond \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --amount 500 \
  --delegation-limit-xor 100000 \
  --operator-commission-bps 500 \
  --monetary-plan bond-plan.json
```

Firmar las condiciones prueba que las aceptaste. El libro mayor rechaza una nominación cuando las condiciones difieren, cuando superaría el límite del validador o cuando tu stake resultante es inferior a `min_nomination_bond`.

Un validador nominado puede ser penalizado, y entonces tu stake también puede perder valor. Lee [Penalizaciones](#penalties) antes de delegar.

## Recompensas {#rewards}

Los validadores obtienen ingresos de las comisiones que pagan los usuarios. El protocolo no crea XOR nuevo para las recompensas.

1. Según la política de comisiones de validación sujeta a la gobernanza, la red cobra por los pagos en el activo de pago de la política.
2. Un contrato sujeto a la gobernanza convierte en XOR las comisiones recaudadas.
3. El libro mayor coloca el XOR que recibió en un pool de recompensas protegido y lo divide según los bloques que sirvió cada validador en cada mes natural.
4. Para cada validador, primero se paga la comisión. El resto se reparte entre el validador y sus nominadores en proporción a lo que tienen en stake.

Por ejemplo, un validador gana 100 XOR en un mes. Tiene el 20% de los fondos en stake, y dos nominadores tienen el 30% y el 50%:

| Comisión | Validador | Primer nominador | Segundo nominador |
| --- | --- | --- | --- |
| 0% | 20 XOR | 30 XOR | 50 XOR |
| 10% | 28 XOR | 27 XOR | 45 XOR |

Las recompensas se acumulan automáticamente por el stake que tenías en cada momento. El stake que estás retirando deja de generar recompensas en el bloque en el que programas el retiro.

Una red paga recompensas solo después de que la gobernanza haya promulgado una política de comisiones de validación y una configuración de pagos. Consulta [Parlamento de SORA](/es/blockchain/governance.md#sora-parliament).

### Reclamar recompensas {#claim-rewards}

Comprueba tu saldo a través de Torii en `GET /v1/nexus/public-lanes/{lane_id}/rewards/pending?account=<account-id>`. El campo `claimable` es verdadero cuando el importe alcanza el umbral de pago de la política. Los importes menores quedan reservados para ti y se siguen acumulando.

Prepara un plan `ClaimRewards` y después reclama:

```bash
iroha --config staker.toml --fee-payer authority app staking claim-rewards \
  --lane-id 0 \
  --claim-plan claim-plan.json
```

Solo el destinatario puede firmar una reclamación. Las reclamaciones no tienen fecha límite.

## Retirar stake {#withdraw-stake}

Un retiro requiere dos transacciones con un período de espera entre ellas:

```bash
# Start the withdrawal.
iroha --config staker.toml --fee-payer authority app staking schedule-unbond \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --amount 500 \
  --request-id "$WITHDRAWAL_HASH" \
  --release-at-ms "$RELEASE_AT_MS"

# After the waiting period, prepare a FinalizeUnbond plan and collect it.
iroha --config staker.toml --fee-payer authority app staking finalize-unbond \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --request-id "$WITHDRAWAL_HASH" \
  --monetary-plan withdrawal-plan.json
```

Elige un hash de solicitud único y consérvalo, porque el segundo comando lo necesita. El momento de liberación debe ser al menos `unbonding_delay_ms` posterior a la primera transacción. El libro mayor paga solo cuando se cumplen ambas condiciones:

- ha pasado el momento de liberación
- el stake ya no se puede penalizar por los bloques que respaldó

La segunda condición puede tardar más que la primera. Con los parámetros predeterminados, añade 10 800 bloques después del último bloque que respaldó el stake. Un retiro que ya se puede cobrar no tiene fecha límite.

Un retiro parcial debe dejar una nominación de al menos `min_nomination_bond`. De lo contrario, retírala por completo.

## Salir del conjunto de validadores {#leave-the-validator-set}

```bash
iroha --config validator.toml --fee-payer authority app staking exit \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --release-at-ms "$RELEASE_AT_MS"
```

Una salida excluye al validador de las elecciones posteriores. No pone fin al servicio que ya está programado. Mantén el nodo en ejecución hasta que el comité actual entregue el relevo: hasta entonces, el validador sigue votando y todavía puede ser penalizado. Si no hay un comité de relevo listo, el actual permanece en su puesto.

Después, retira el stake propio como se describe arriba. Retirar lo último que queda del stake propio también inicia una salida. El libro mayor libera la identidad del nodo solo después de que se haya pagado todo el stake del registro. Para volver más tarde, regístrate con una nueva identidad de nodo.

## Penalizaciones {#penalties}

Un validador es penalizado cuando evidencias firmadas prueban que infringió las reglas del consenso.

| Evidencia | Qué firmó el validador |
| --- | --- |
| Doble propuesta | Dos propuestas distintas para la misma altura y vista |
| Doble voto | Dos votos distintos en la misma ronda |
| Doble mensaje de tiempo agotado | Dos mensajes de tiempo agotado contradictorios para la misma vista |
| Propuesta no válida | Una propuesta cuyos campos firmados infringen el protocolo |
| Certificados en conflicto | Certificados de confirmación de bloques distintos en la misma vista |

Dos certificados de confirmación de vistas distintas también prueban un fallo de seguridad del consenso, pero no muestran quién lo causó. El libro mayor los registra sin penalización. Estar desconectado no constituye una evidencia y no se penaliza.

### De la evidencia a la penalización {#from-evidence-to-penalty}

1. Los nodos intercambian evidencias por la red de consenso. No hay ninguna transacción ni API para enviarlas.
2. Un validador incluye la evidencia en un bloque, y todos los validadores comprueban las firmas. El libro mayor la registra con el estado `pending`. Se aceptan evidencias hasta `evidence_horizon_blocks` bloques después de la infracción.
3. Después de `slashing_delay_blocks` bloques, el libro mayor aplica la penalización al comienzo de un bloque y marca la evidencia como `applied`. Nada puede cancelarla.

La penalización es de `max_slash_bps` sobre el stake que respaldaba al validador a la altura de la infracción. La política predeterminada de las plantillas de génesis es 10 000, es decir, el 100%. Primero paga el stake propio del validador. Los nominadores asumen el resto, si lo hay, en proporción a su stake. El stake añadido después de la infracción no se toca, pero el que se está retirando todavía puede penalizarse. Los fondos penalizados van a la cuenta receptora que define la política. La penalización también excluye al validador de las elecciones posteriores.

Un operador puede leer las evidencias registradas:

```bash
iroha --operator-private-key-file <absolute-path> \
  ops sumeragi evidence list
```

El modelo también define `SlashPublicLaneValidator` para penalizaciones manuales. El ejecutor integrado solo la acepta en el génesis.

## Parámetros {#parameters}

Dos parámetros en la cadena controlan el staking. El génesis establece ambos.

`sumeragi_npos_parameters` controla las elecciones y las evidencias:

| Campo | Valor predeterminado | Significado |
| --- | --- | --- |
| `max_validators` | `31` | Tamaño máximo del comité, un valor `3f + 1` de 4 a 31 |
| `min_self_bond` | `1000` | Stake propio mínimo para poder ser elegido |
| `min_nomination_bond` | `1` | Nominación mínima |
| `epoch_length_blocks` | `3600` | Bloques de una época, fijo después del génesis |
| `evidence_horizon_blocks` | `7200` | Durante cuánto tiempo se aceptan evidencias, fijo después del génesis |
| `slashing_delay_blocks` | `3600` | Espera antes de una penalización, fija después del génesis |

`public_lane_staking_v1` controla los fondos. Los valores siguientes son los predeterminados que escriben las herramientas de génesis:

| Campo | Valor predeterminado | Significado |
| --- | --- | --- |
| `min_validator_stake` | `1` | Stake inicial mínimo. También se aplica `min_self_bond` |
| `unbonding_delay_ms` | `0` | Tiempo mínimo antes de que se pueda pagar un retiro |
| `max_slash_bps` | `10000` | Penalización, en centésimas de punto porcentual |
| `max_stake_shares_per_validator` | `256` | Número máximo de cuentas con stake por validador |
| `max_pending_unbonds_per_share` | `8` | Retiros abiertos por cuenta con stake y validador |

Las redes eligen sus propios valores. Por ejemplo, la plantilla de génesis de Taira fija `unbonding_delay_ms` en 1 814 400 000, es decir, 21 días. Lee los valores vigentes con `iroha ledger parameter list all`.

La configuración `[nexus.staking]` de cada nodo selecciona cómo obtienen validadores los carriles. Los carriles públicos usan `public_validator_mode = "stake_elected"` y los carriles restringidos usan `restricted_validator_mode = "admin_managed"`.

## API y supervisión {#apis-and-monitoring}

| Ruta | Devuelve |
| --- | --- |
| `GET /v1/nexus/public-lanes/{lane_id}/validators` | Validadores, nodos, stake y estado |
| `GET /v1/nexus/public-lanes/{lane_id}/stake` | Participaciones de stake y retiros pendientes |
| `GET /v1/nexus/public-lanes/{lane_id}/rewards/pending` | Recompensas sin reclamar de una cuenta |
| `POST /v1/nexus/staking/prepare` | Un plan exacto para un pago de staking |
| `GET /v1/sumeragi/evidence` | Evidencias registradas, para operadores |

Entre las métricas útiles de Prometheus están `nexus_public_lane_validator_total`, `nexus_public_lane_validator_activation_total`, `nexus_public_lane_stake_bonded`, `nexus_public_lane_unbond_pending` y `nexus_public_lane_slash_total`.

Las instrucciones de staking figuran en el [código fuente del modelo de datos](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_data_model/src/isi/staking.rs).

## Temas relacionados {#related-topics}

- [Consenso](/es/blockchain/consensus.md)
- [Gobernanza y actualizaciones del entorno de ejecución](/es/blockchain/governance.md)
- [Rendimiento y métricas](/es/guide/advanced/metrics.md)
- [Especificación del staking en carriles públicos](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/nexus_public_lanes.md)
